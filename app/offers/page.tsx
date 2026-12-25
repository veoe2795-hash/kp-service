import type { Metadata } from 'next';
import { DisabledTabView } from '@/components/DisabledTabView';
import { OffersView } from '@/components/OffersView';
import { PublicShell } from '@/components/PublicShell';
import { getPublicPayload, isNavTabEnabled } from '@/lib/db';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export const metadata: Metadata = {
  title: 'Offers | KP Services',
  description: 'View current active offers and announcements published by KP Services.',
};

export default function OffersPage() {
  const data = getPublicPayload();
  const enabled = isNavTabEnabled('/offers');
  return (
    <PublicShell data={data}>
      {enabled ? <OffersView data={data} /> : <DisabledTabView pageName="Offers" />}
    </PublicShell>
  );
}
