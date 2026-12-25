import type { Metadata } from 'next';
import { AboutView } from '@/components/AboutView';
import { DisabledTabView } from '@/components/DisabledTabView';
import { PublicShell } from '@/components/PublicShell';
import { getPublicPayload, isNavTabEnabled } from '@/lib/db';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export const metadata: Metadata = {
  title: 'About Us | KP Services',
  description: 'Learn about KP Services in Sativali Naka, Vasai (E) — our mission, vision, and service portfolio.',
};

export default function AboutPage() {
  const data = getPublicPayload();
  const enabled = isNavTabEnabled('/about');
  return (
    <PublicShell data={data}>
      {enabled ? <AboutView data={data} /> : <DisabledTabView pageName="About Us" />}
    </PublicShell>
  );
}
