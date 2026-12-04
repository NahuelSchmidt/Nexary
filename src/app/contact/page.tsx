import type { Metadata } from 'next';
import CtaSection from '@/components/sections/cta-section';

export const metadata: Metadata = {
  title: 'Contacto',
  description:
    'Contanos tu proyecto por WhatsApp: páginas web, sistemas de gestión, apps o inteligencia artificial para tu negocio. Te respondemos en el día.',
  alternates: { canonical: '/contact' },
};

export default function ContactPage() {
  return (
    <div className="flex min-h-[100svh] items-center pt-24">
      <div className="w-full">
        <CtaSection />
      </div>
    </div>
  );
}
