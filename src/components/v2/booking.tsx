import { Check, MessageCircle } from 'lucide-react';
import Reveal from '@/components/effects/reveal';
import { RiseText } from '@/components/v2/scenes';
import { BookingWidget } from '@/components/v2/booking-widget';
import { whatsAppLink } from '@/lib/site';

const POINTS = ['Contame tu idea o tu negocio', 'Vemos qué se puede resolver', 'Sin compromiso'];

export function Booking() {
  return (
    <section id="agendar" className="v2-light scroll-mt-20 py-28 md:py-36">
      <div className="mx-auto grid max-w-[1100px] gap-12 px-6 md:grid-cols-12">
        <div className="md:col-span-5">
          <div className="md:sticky md:top-28">
            <RiseText text="¿Charlamos?" accent={['¿Charlamos?']} className="text-[clamp(2.2rem,4.4vw,3.6rem)] font-medium leading-[1.05] tracking-[-0.04em]" />
            <Reveal>
              <p className="mt-5 max-w-sm text-black/55">Una llamada corta, de 30 minutos, para conocernos y ver cómo te puedo ayudar.</p>
              <ul className="mt-8 space-y-3.5">
                {POINTS.map((t) => (
                  <li key={t} className="flex items-center gap-3 text-[15px]">
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md border border-black/10">
                      <Check className="h-3.5 w-3.5 text-primary" />
                    </span>
                    {t}
                  </li>
                ))}
              </ul>
              <p className="mt-10 font-mono text-xs text-black/45">Elegí día y horario, completá tus datos y lo confirmamos por WhatsApp.</p>
              <a
                href={whatsAppLink}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-2 text-sm text-black/60 underline-offset-4 hover:text-black hover:underline"
              >
                <MessageCircle className="h-4 w-4" /> ¿Preferís escribir? Hablemos por WhatsApp
              </a>
            </Reveal>
          </div>
        </div>
        <Reveal className="min-w-0 md:col-span-7">
          <BookingWidget />
        </Reveal>
      </div>
    </section>
  );
}
