import type { MetadataRoute } from 'next';
import { getPublicPayload } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = (process.env.APP_URL || 'http://localhost:3000').replace(/\/+$/, '');
  const payload = getPublicPayload();

  const staticRoutes = ['', '/services', '/about', '/gallery', '/offers', '/contact'].map((route) => ({
    url: `${base}${route}`,
    lastModified: new Date(payload.updatedAt),
    changeFrequency: 'weekly' as const,
    priority: route === '' ? 1 : 0.8,
  }));

  const serviceRoutes = payload.services.map((svc) => ({
    url: `${base}/services/${svc.slug}`,
    lastModified: new Date(svc.updatedAt || payload.updatedAt),
    changeFrequency: 'weekly' as const,
    priority: 0.7,
  }));

  return [...staticRoutes, ...serviceRoutes];
}
