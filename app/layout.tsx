import type { Metadata } from 'next';
import { getPublicPayload } from '@/lib/db';
import './globals.css';

export async function generateMetadata(): Promise<Metadata> {
  const payload = getPublicPayload();
  const { website } = payload.settings;
  const baseUrl = process.env.APP_URL || undefined;
  return {
    title: website.seoTitle || 'KP Services – Computer Repair, CCTV, IT & Multi-Service Hub',
    description:
      website.seoDescription ||
      'KP Services in Vasai (E) offers Computer Repair, CCTV, Printer Service, Networking, Home Appliances, Interior, Fabrication, Printing, Packers & Movers, and Insurance.',
    metadataBase: baseUrl ? new URL(baseUrl) : undefined,
    openGraph: {
      title: website.seoTitle || 'KP Services – Your One Stop Solution for All Services',
      description: website.seoDescription,
      type: 'website',
      siteName: website.brandName || 'KP Services',
    },
    twitter: {
      card: 'summary_large_image',
      title: website.seoTitle || 'KP Services – Your One Stop Solution for All Services',
      description: website.seoDescription,
    },
  };
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Manrope:wght@400;500;600;700;800&family=Outfit:wght@400;500;600;700;800;900&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-kp-outfit antialiased" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
