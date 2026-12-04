import { FAQ } from '@/components/v2/light';
import { INSTAGRAM_URL, LINKEDIN_URL, SITE_URL, WHATSAPP_NUMBER } from '@/lib/site';

/** Datos para Google (schema.org): quién es Nexary, qué hace y dónde. */
const SERVICES = [
  'Desarrollo de páginas web',
  'Sistemas de gestión a medida',
  'Aplicaciones móviles',
  'Plataformas SaaS',
  'Inteligencia artificial para negocios',
  'Automatización de procesos',
];

function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}

export function OrganizationJsonLd() {
  return (
    <JsonLd
      data={{
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'ProfessionalService',
            '@id': `${SITE_URL}/#organization`,
            name: 'Nexary',
            url: SITE_URL,
            logo: `${SITE_URL}/img/Nexary.png`,
            image: `${SITE_URL}/opengraph-image.png`,
            description:
              'Estudio de desarrollo de software. Páginas web, sistemas de gestión, apps móviles, SaaS e inteligencia artificial a medida para negocios y empresas.',
            telephone: `+${WHATSAPP_NUMBER}`,
            address: {
              '@type': 'PostalAddress',
              addressLocality: 'La Plata',
              addressRegion: 'Buenos Aires',
              addressCountry: 'AR',
            },
            areaServed: [{ '@type': 'Country', name: 'Argentina' }, 'Latinoamérica'],
            sameAs: [INSTAGRAM_URL, LINKEDIN_URL],
            founder: { '@type': 'Person', name: 'Nahuel Schmidt', sameAs: LINKEDIN_URL },
            hasOfferCatalog: {
              '@type': 'OfferCatalog',
              name: 'Servicios',
              itemListElement: SERVICES.map((name) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name } })),
            },
          },
          {
            '@type': 'WebSite',
            '@id': `${SITE_URL}/#website`,
            url: SITE_URL,
            name: 'Nexary',
            inLanguage: 'es-AR',
            publisher: { '@id': `${SITE_URL}/#organization` },
          },
        ],
      }}
    />
  );
}

export function FaqJsonLd() {
  return (
    <JsonLd
      data={{
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: FAQ.map(([question, answer]) => ({
          '@type': 'Question',
          name: question,
          acceptedAnswer: { '@type': 'Answer', text: answer },
        })),
      }}
    />
  );
}
