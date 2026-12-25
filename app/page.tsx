import { HomeView } from '@/components/HomeView';
import { PublicShell } from '@/components/PublicShell';
import { getPublicPayload } from '@/lib/db';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default function HomePage() {
  const data = getPublicPayload();
  const { website, contact, maps } = data.settings;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: website.brandName,
    description: website.seoDescription,
    telephone: contact.phoneDisplay,
    address: {
      '@type': 'PostalAddress',
      streetAddress: contact.address,
      addressLocality: 'Vasai East',
      addressRegion: 'Maharashtra',
      postalCode: '401208',
      addressCountry: 'IN',
    },
    hasMap: maps.googleMapsLink,
  };

  return (
    <PublicShell data={data}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <HomeView data={data} />
    </PublicShell>
  );
}
