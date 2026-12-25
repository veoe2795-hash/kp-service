import type { Metadata } from 'next';
import { ContactView } from '@/components/ContactView';
import { DisabledTabView } from '@/components/DisabledTabView';
import { PublicShell } from '@/components/PublicShell';
import { getPublicPayload, isNavTabEnabled } from '@/lib/db';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export const metadata: Metadata = {
  title: 'Contact Us | KP Services',
  description: 'Send an enquiry, call, WhatsApp, or visit KP Services at Shop No. 27, Dhanya Sativali Nagari Bldg., Sativali Naka, Vasai (E) 401208.',
};

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string }>;
}) {
  const data = getPublicPayload();
  const params = await searchParams;
  const enabled = isNavTabEnabled('/contact');
  return (
    <PublicShell data={data}>
      {enabled ? (
        <ContactView data={data} defaultService={params.service || ''} />
      ) : (
        <DisabledTabView pageName="Contact Us" />
      )}
    </PublicShell>
  );
}
