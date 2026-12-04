import type { Metadata } from 'next';
import { Sora, Geist_Mono } from 'next/font/google';
import './globals.css';
import '@/components/v2/v2.css';
import Navbar from '@/components/v2/header';
import Footer from '@/components/v2/footer';
import WhatsAppFloatingButton from '@/components/whatsapp-floating-button';
import SmoothScroll from '@/components/v2/smooth-scroll';
import { cn } from '@/lib/utils';
import { SITE_URL } from '@/lib/site';
import { OrganizationJsonLd } from '@/components/structured-data';

const sora = Sora({
  subsets: ['latin'],
  variable: '--font-sora',
});

const geistMono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-geist-mono',
});

const TITLE = 'Nexary | Desarrollo de software, páginas web y sistemas a medida';
const DESCRIPTION =
  'Creamos páginas web, sistemas de gestión, apps móviles, SaaS y soluciones con inteligencia artificial a medida para negocios y empresas de Argentina y Latinoamérica.';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: TITLE, template: '%s | Nexary' },
  description: DESCRIPTION,
  keywords: [
    'desarrollo de software a medida',
    'páginas web para negocios',
    'diseño web',
    'sistemas de gestión',
    'sistema de stock y ventas',
    'apps móviles',
    'SaaS',
    'inteligencia artificial para empresas',
    'agencia de software Argentina',
  ],
  alternates: { canonical: '/' },
  icons: { icon: '/favicon.ico' },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: SITE_URL,
    siteName: 'Nexary',
    locale: 'es_AR',
    type: 'website',
  },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es-AR" className={cn(sora.variable, geistMono.variable)} suppressHydrationWarning>
      <head>
        {/* v2: always dark chrome; light sections set their own colors */}
        <OrganizationJsonLd />
      </head>
      <body className="flex min-h-screen flex-col">
        <Navbar />
        <main className="flex-grow">{children}</main>
        <Footer />
        <WhatsAppFloatingButton />
        <SmoothScroll />
      </body>
    </html>
  );
}
