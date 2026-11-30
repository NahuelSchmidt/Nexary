"use client";

import { ArrowLeft, ArrowRight, Check, Loader2, MessageCircle, Phone, Video } from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { BOOKING_API_URL, BOOKING_HOURS, WHATSAPP_NUMBER, whatsAppLink } from '@/lib/site';
import { cn } from '@/lib/utils';

/**
 * Reserva nativa con dos modos:
 * - Con BOOKING_API_URL: los horarios salen del CRM de Nexary y la reunión entra a su Agenda, que
 *   manda la confirmación y los recordatorios por WhatsApp.
 * - Sin ella (por ahora): horarios fijos de BOOKING_HOURS, y al confirmar se abre WhatsApp con la
 *   reserva escrita para mandársela a Nahuel.
 */

type Day = { day: string; slots: string[] };
type Availability = { agency: string; durationMin: number; hasMeetingLink: boolean; days: Day[] };
type Format = 'meet' | 'whatsapp' | 'phone';
type Booked = { startsAt: string; meetingLink: string | null; format: Format; whatsappUrl?: string };

const VIA_WHATSAPP = !BOOKING_API_URL;

/** Horarios de lunes a viernes en hora de Argentina (UTC-3, sin horario de verano). */
function localAvailability(now = Date.now()): Availability {
  const { days: weekdays, from, to, durationMin, minNoticeHours, daysAhead } = BOOKING_HOURS;
  const step = durationMin * 60_000;
  const earliest = now + minNoticeHours * 3_600_000;
  const todayAr = new Date(now - 3 * 3_600_000).toISOString().slice(0, 10);
  const days: Day[] = [];
  for (let i = 0; i < daysAhead; i++) {
    const day = new Date(Date.parse(`${todayAr}T12:00:00Z`) + i * 86_400_000).toISOString().slice(0, 10);
    if (!weekdays.includes(new Date(`${day}T12:00:00Z`).getUTCDay() || 7)) continue;
    const end = Date.parse(`${day}T${to}:00-03:00`);
    const slots: string[] = [];
    for (let t = Date.parse(`${day}T${from}:00-03:00`); t + step <= end; t += step) {
      if (t >= earliest) slots.push(new Date(t).toISOString());
    }
    if (slots.length) days.push({ day, slots });
  }
  return { agency: 'Nexary', durationMin, hasMeetingLink: false, days };
}

const TZ = 'America/Argentina/Buenos_Aires';
const weekdayFmt = new Intl.DateTimeFormat('es-AR', { timeZone: 'UTC', weekday: 'short' });
const dayNumFmt = new Intl.DateTimeFormat('es-AR', { timeZone: 'UTC', day: 'numeric', month: 'short' });
const timeFmt = new Intl.DateTimeFormat('es-AR', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
const longFmt = new Intl.DateTimeFormat('es-AR', { timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long' });

const FORMATS: { id: Format; label: string; icon: typeof Video }[] = [
  { id: 'meet', label: 'Videollamada', icon: Video },
  { id: 'whatsapp', label: 'WhatsApp', icon: MessageCircle },
  { id: 'phone', label: 'Llamada', icon: Phone },
];

const capFirst = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
const dayDate = (day: string) => new Date(`${day}T12:00:00Z`);
const clean = (t: string) => t.replace('.', '');
const longWhen = (iso: string) => `${capFirst(longFmt.format(new Date(iso)).replace(',', ''))} a las ${timeFmt.format(new Date(iso))}`;

export function BookingWidget() {
  const [data, setData] = useState<Availability | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [day, setDay] = useState<string | null>(null);
  const [slot, setSlot] = useState<string | null>(null);
  const [format, setFormat] = useState<Format>('meet');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [booked, setBooked] = useState<Booked | null>(null);
  const doneRef = useRef<HTMLDivElement>(null);

  // La confirmación es más corta que el formulario: se la trae a la vista para que no quede arriba.
  useEffect(() => {
    if (booked) doneRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [booked]);

  async function load() {
    setLoadError(false);
    if (!BOOKING_API_URL) {
      const local = localAvailability();
      setData(local);
      setDay((current) => (current && local.days.some((d) => d.day === current) ? current : local.days[0]?.day ?? null));
      return;
    }
    try {
      const res = await fetch(BOOKING_API_URL, { cache: 'no-store' });
      if (!res.ok) throw new Error(String(res.status));
      const json = (await res.json()) as Availability;
      setData(json);
      setDay((current) => (current && json.days.some((d) => d.day === current) ? current : json.days[0]?.day ?? null));
    } catch {
      setLoadError(true);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const slots = useMemo(() => data?.days.find((d) => d.day === day)?.slots ?? [], [data, day]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!slot) return;
    const form = new FormData(event.currentTarget);
    if (!BOOKING_API_URL) {
      if (form.get('website')) return;
      const text = whatsappMessage(slot, format, form);
      const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
      // Se abre en el mismo clic, así el navegador no lo bloquea.
      if (!window.open(url, '_blank', 'noopener')) window.location.href = url;
      setBooked({ startsAt: slot, meetingLink: null, format, whatsappUrl: url });
      return;
    }
    setSending(true);
    setError(null);
    try {
      const res = await fetch(BOOKING_API_URL, {
        method: 'POST',
        // text/plain keeps it a "simple" request (no CORS preflight); the CRM parses the JSON body.
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify({
          startsAt: slot,
          format,
          name: form.get('name'),
          phone: form.get('phone'),
          email: form.get('email') || undefined,
          company: form.get('company') || undefined,
          message: form.get('message') || undefined,
          website: form.get('website') || undefined,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(json.error ?? 'No se pudo agendar. Probá de nuevo.');
        // Si el horario se ocupó, se vuelve a elegir con los horarios actualizados.
        if (res.status === 409) {
          setSlot(null);
          load();
        }
        return;
      }
      setBooked({ startsAt: json.startsAt, meetingLink: json.meetingLink, format });
    } catch {
      setError('No hay conexión. Probá de nuevo o escribinos por WhatsApp.');
    } finally {
      setSending(false);
    }
  }

  const shell = 'v2-card-light min-w-0 rounded-2xl p-5 sm:p-7';

  if (booked) {
    return (
      <div ref={doneRef} className={cn(shell, 'flex min-h-[420px] flex-col items-center justify-center text-center')}>
        <span className="grid h-14 w-14 place-items-center rounded-full bg-primary text-black shadow-[0_10px_40px_-12px_rgba(34,197,94,0.8)]">
          {booked.whatsappUrl ? <MessageCircle className="h-7 w-7" /> : <Check className="h-7 w-7" />}
        </span>
        <h3 className="mt-6 text-2xl font-medium tracking-[-0.03em]">
          {booked.whatsappUrl ? '¡Ya casi! Enviá el mensaje' : '¡Listo, quedó agendada!'}
        </h3>
        <p className="mt-3 max-w-sm text-black/60">
          <span className="font-medium text-black">{longWhen(booked.startsAt)}</span> (hora de Argentina).
        </p>
        {booked.whatsappUrl ? (
          <>
            <p className="mt-2 max-w-sm text-sm text-black/55">
              Te abrimos WhatsApp con tu reserva escrita: tocá enviar y te confirmo el horario por ahí.
            </p>
            <a
              href={booked.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex items-center gap-2 rounded-md bg-primary px-5 py-3 text-sm font-medium text-black"
            >
              <MessageCircle className="h-4 w-4" /> ¿No se abrió? Abrir WhatsApp
            </a>
          </>
        ) : (
          <p className="mt-2 max-w-sm text-sm text-black/55">
            Te mandamos la confirmación por WhatsApp
            {booked.format === 'meet' && booked.meetingLink ? ' con el link de la videollamada' : ''}, y un recordatorio antes de la
            llamada.
          </p>
        )}
      </div>
    );
  }

  if (loadError) {
    return (
      <div className={cn(shell, 'flex min-h-[420px] flex-col items-center justify-center text-center')}>
        <p className="max-w-xs text-black/60">No pudimos cargar los horarios en este momento.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button onClick={load} className="rounded-md border border-black/10 px-5 py-3 text-sm font-medium">
            Reintentar
          </button>
          <a href={whatsAppLink} target="_blank" rel="noopener noreferrer" className="rounded-md bg-primary px-5 py-3 text-sm font-medium text-black">
            Escribinos por WhatsApp
          </a>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className={cn(shell, 'grid min-h-[420px] place-items-center')}>
        <Loader2 className="h-6 w-6 animate-spin text-black/30" aria-label="Cargando horarios" />
      </div>
    );
  }

  if (slot) {
    return (
      <form onSubmit={submit} className={cn(shell, 'grid gap-4')}>
        <button type="button" onClick={() => setSlot(null)} className="inline-flex w-fit items-center gap-1.5 text-sm text-black/55 hover:text-black">
          <ArrowLeft className="h-4 w-4" /> Cambiar horario
        </button>
        <div className="rounded-xl border border-primary/30 bg-primary/10 px-4 py-3 text-[15px]">
          <span className="font-medium">{longWhen(slot)}</span>
          <span className="text-black/55"> · {data.durationMin} min</span>
        </div>

        <fieldset className="grid gap-2">
          <legend className="mb-2 text-sm font-medium">¿Cómo preferís hablar?</legend>
          <div className="grid grid-cols-3 gap-2">
            {FORMATS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setFormat(id)}
                aria-pressed={format === id}
                className={cn(
                  'flex flex-col items-center gap-1.5 rounded-xl border px-2 py-3 text-[13px] transition-colors',
                  format === id ? 'border-primary bg-white font-medium shadow-sm' : 'border-black/10 text-black/60 hover:border-black/25',
                )}
              >
                <Icon className={cn('h-4 w-4', format === id && 'text-primary')} />
                {label}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="grid gap-3 sm:grid-cols-2">
          <Input name="name" label="Tu nombre" required autoComplete="name" minLength={2} />
          <Input name="phone" label="Tu WhatsApp" required type="tel" autoComplete="tel" placeholder="221 555 0101" />
          <Input name="company" label="Tu negocio (opcional)" autoComplete="organization" />
          <Input name="email" label="Email (opcional)" type="email" autoComplete="email" />
        </div>
        <label className="grid gap-1.5 text-sm">
          <span className="font-medium">¿Qué te gustaría resolver? (opcional)</span>
          <textarea
            name="message"
            rows={3}
            maxLength={1000}
            className="resize-none rounded-lg border border-black/10 bg-white px-3.5 py-2.5 text-[15px] outline-none focus:border-primary"
            placeholder="Ej.: llevo el stock en Excel y se me mezcla todo"
          />
        </label>
        {/* Campo trampa para bots: las personas no lo ven. */}
        <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

        {error && <p className="rounded-lg bg-red-50 px-3.5 py-2.5 text-sm text-red-700">{error}</p>}

        <button
          type="submit"
          disabled={sending}
          className="mt-1 inline-flex items-center justify-center gap-2 rounded-md bg-primary px-6 py-3.5 text-base font-medium text-black shadow-[0_10px_40px_-12px_rgba(34,197,94,0.7)] disabled:opacity-60"
        >
          {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {sending ? 'Agendando…' : VIA_WHATSAPP ? 'Confirmar por WhatsApp' : 'Confirmar llamada'}
          {!sending && <ArrowRight className="h-4 w-4" />}
        </button>
        <p className="text-center text-xs text-black/45">
          {VIA_WHATSAPP
            ? 'Se abre WhatsApp con tu reserva lista para enviar.'
            : 'Te llega la confirmación y un recordatorio por WhatsApp.'}
        </p>
      </form>
    );
  }

  return (
    <div className={shell}>
      <p className="text-sm font-medium">Elegí el día</p>
      {data.days.length === 0 ? (
        <p className="mt-4 text-black/60">
          No quedan horarios libres por ahora.{' '}
          <a href={whatsAppLink} target="_blank" rel="noopener noreferrer" className="font-medium text-primary underline">
            Escribinos por WhatsApp
          </a>
          .
        </p>
      ) : (
        <>
          <div className="-mx-1 mt-3 flex gap-2 overflow-x-auto px-1 pb-2" data-lenis-prevent>
            {data.days.map((d) => (
              <button
                key={d.day}
                onClick={() => setDay(d.day)}
                aria-pressed={day === d.day}
                className={cn(
                  'flex w-[4.6rem] shrink-0 flex-col items-center rounded-xl border py-2.5 transition-colors',
                  day === d.day ? 'border-primary bg-white shadow-sm' : 'border-black/10 hover:border-black/25',
                )}
              >
                <span className="text-xs capitalize text-black/50">{clean(weekdayFmt.format(dayDate(d.day)))}</span>
                <span className={cn('text-[15px] font-medium', day === d.day && 'text-primary')}>{clean(dayNumFmt.format(dayDate(d.day)))}</span>
              </button>
            ))}
          </div>
          <p className="mt-5 text-sm font-medium">Elegí el horario <span className="font-normal text-black/45">(hora de Argentina)</span></p>
          <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
            {slots.map((s) => (
              <button
                key={s}
                onClick={() => {
                  setError(null);
                  setSlot(s);
                }}
                className="rounded-lg border border-black/10 bg-white py-2.5 text-[15px] font-medium tabular-nums transition-colors hover:border-primary hover:text-primary"
              >
                {timeFmt.format(new Date(s))}
              </button>
            ))}
          </div>
          {error && <p className="mt-4 rounded-lg bg-red-50 px-3.5 py-2.5 text-sm text-red-700">{error}</p>}
        </>
      )}
    </div>
  );
}

const FORMAT_TEXT: Record<Format, string> = { meet: 'Videollamada', whatsapp: 'Videollamada por WhatsApp', phone: 'Llamada telefónica' };

/** El mensaje que el cliente le manda a Nahuel para reservar. */
function whatsappMessage(slot: string, format: Format, form: FormData) {
  const field = (name: string) => String(form.get(name) ?? '').trim();
  const lines = [
    'Hola Nahuel! Quiero agendar una llamada con Nexary.',
    '',
    `📅 ${longWhen(slot)} (hora de Argentina)`,
    `💬 ${FORMAT_TEXT[format]}`,
    '',
    `Nombre: ${field('name')}`,
  ];
  if (field('company')) lines.push(`Negocio: ${field('company')}`);
  lines.push(`WhatsApp: ${field('phone')}`);
  if (field('email')) lines.push(`Email: ${field('email')}`);
  if (field('message')) lines.push('', `Qué quiero resolver: ${field('message')}`);
  return lines.join('\n');
}

function Input({ label, ...props }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="grid gap-1.5 text-sm">
      <span className="font-medium">{label}</span>
      <input
        {...props}
        className="rounded-lg border border-black/10 bg-white px-3.5 py-2.5 text-[15px] outline-none focus:border-primary"
      />
    </label>
  );
}
