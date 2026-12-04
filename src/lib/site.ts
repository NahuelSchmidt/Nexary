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

export const SITE_URL = 'https://www.nexary.solutions';

export const GITHUB_URL = 'https://github.com/NahuelSchmidt';
export const LINKEDIN_URL = 'https://www.linkedin.com/in/nahuel-schmidt-a248a426a/';
export const INSTAGRAM_URL = 'https://www.instagram.com/nexary.solutions/';

// Booking API of the Nexary CRM: free slots come from its agenda, and a booking lands there with
// WhatsApp confirmation and reminders. Set NEXT_PUBLIC_BOOKING_API_URL=off to fall back to the
// WhatsApp mode (fixed BOOKING_HOURS, the visitor sends the booking as a WhatsApp message).
const BOOKING_API_ENV = process.env.NEXT_PUBLIC_BOOKING_API_URL;
export const BOOKING_API_URL: string | null =
  BOOKING_API_ENV === 'off' ? null : BOOKING_API_ENV || 'https://crm-umber-five.vercel.app/api/public/booking/nexary';

// Only used in the WhatsApp mode.
export const BOOKING_HOURS = {
  days: [1, 2, 3, 4, 5], // lunes a viernes
  from: '08:00',
  to: '18:30',
  durationMin: 30,
  minNoticeHours: 2,
  daysAhead: 14,
};
