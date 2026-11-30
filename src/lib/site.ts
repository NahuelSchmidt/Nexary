export const WHATSAPP_NUMBER = '5492216229441';

const WHATSAPP_MESSAGE =
  'Hola! Vi la web de Nexary y me interesa desarrollar una web o sistema para mi empresa. ¿Podemos hablar sobre el proyecto?';

export const whatsAppLink = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;

// Secondary path for people who only need a website (systems stay the main call to action)
const WHATSAPP_WEB_MESSAGE = 'Hola! Vi la web de Nexary y quiero una página web para mi negocio. ¿Podemos hablar?';
export const whatsAppWebLink = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_WEB_MESSAGE)}`;

// For people interested in adding AI (agents, automations) to their business
const WHATSAPP_AI_MESSAGE = 'Hola! Vi la web de Nexary y me interesa sumar inteligencia artificial a mi negocio. ¿Podemos hablar?';
export const whatsAppAiLink = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_AI_MESSAGE)}`;

export const navLinks = [
  { href: '/#servicios', label: 'Servicios' },
  { href: '/#proyectos', label: 'Proyectos' },
  { href: '/#proceso', label: 'Proceso' },
  { href: '/contact', label: 'Contacto' },
];

export const GITHUB_URL = 'https://github.com/NahuelSchmidt';

// Booking API of the Nexary CRM. While it's not set, the #agendar section works on its own:
// it offers the hours below and the visitor confirms the booking by sending a WhatsApp message.
// Set NEXT_PUBLIC_BOOKING_API_URL (e.g. https://crm-umber-five.vercel.app/api/public/booking/nexary)
// to switch to CRM bookings with automatic confirmation and reminders.
export const BOOKING_API_URL: string | null = process.env.NEXT_PUBLIC_BOOKING_API_URL || null;

export const BOOKING_HOURS = {
  days: [1, 2, 3, 4, 5], // lunes a viernes
  from: '08:00',
  to: '18:30',
  durationMin: 30,
  minNoticeHours: 2,
  daysAhead: 14,
};
