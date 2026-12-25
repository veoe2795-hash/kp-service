import type { Metadata } from 'next';
import { AllServicesView } from '@/components/AllServicesView';
import { DisabledTabView } from '@/components/DisabledTabView';
import { PublicShell } from '@/components/PublicShell';
import { getPublicPayload, isNavTabEnabled } from '@/lib/db';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export const metadata: Metadata = {
  title: 'Explore All Services | KP Services',
  description:
    'Browse all active IT, Computer Repair, CCTV, Printer, Home Appliances, Interior, Fabrication, Printing, Packers & Movers, and Insurance services from KP Services.',
};

export default async function ServicesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const data = getPublicPayload();
  const params = await searchParams;
  const enabled = isNavTabEnabled('/services');

  return (
    <PublicShell data={data}>
      {enabled ? (
        <AllServicesView data={data} initialCategorySlug={params.category || ''} />
      ) : (
        <DisabledTabView pageName="Services" />
      )}
    </PublicShell>
  );
}
