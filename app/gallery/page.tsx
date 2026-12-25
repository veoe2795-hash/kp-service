import type { Metadata } from 'next';
import { DisabledTabView } from '@/components/DisabledTabView';
import { GalleryView } from '@/components/GalleryView';
import { PublicShell } from '@/components/PublicShell';
import { getPublicPayload, isNavTabEnabled } from '@/lib/db';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export const metadata: Metadata = {
  title: 'Gallery | KP Services',
  description: 'Browse project visuals, IT equipment, CCTV installations, modular kitchens, and portfolio highlights from KP Services.',
};

export default function GalleryPage() {
  const data = getPublicPayload();
  const enabled = isNavTabEnabled('/gallery');
  return (
    <PublicShell data={data}>
      {enabled ? <GalleryView data={data} /> : <DisabledTabView pageName="Gallery" />}
    </PublicShell>
  );
}
