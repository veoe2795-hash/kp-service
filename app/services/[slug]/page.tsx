import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { DisabledTabView } from '@/components/DisabledTabView';
import { PublicShell } from '@/components/PublicShell';
import { ServiceDetailView } from '@/components/ServiceDetailView';
import { getPublicPayload, isNavTabEnabled } from '@/lib/db';
import { resolveServiceBySlug } from '@/lib/helpers';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = getPublicPayload();
  const svc = resolveServiceBySlug(data.services, slug);
  if (!svc) return { title: 'Service Not Found | KP Services' };
  return {
    title: `${svc.name} | KP Services`,
    description: svc.shortDescription,
  };
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = getPublicPayload();
  const enabled = isNavTabEnabled('/services');

  if (!enabled) {
    return (
      <PublicShell data={data}>
        <DisabledTabView pageName="Services" />
      </PublicShell>
    );
  }

  const service = resolveServiceBySlug(data.services, slug);
  if (!service) {
    notFound();
  }

  return (
    <PublicShell data={data}>
      <ServiceDetailView data={data} service={service} />
    </PublicShell>
  );
}
