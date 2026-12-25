import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { mutateDb } from '@/lib/db';
import { createId, generateUniqueSlug, safeHref, safeImageSrc } from '@/lib/helpers';
import { serviceSchema } from '@/lib/validators';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  if (!requireAdmin(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const body = await req.json().catch(() => null);
  const parsed = serviceSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid service data' }, { status: 400 });
  }
  const now = new Date().toISOString();
  const created = await mutateDb((db) => {
    const slug = generateUniqueSlug(
      parsed.data.slug || parsed.data.name,
      db.services.map((s) => s.slug)
    );
    const service = {
      id: createId('svc'),
      slug,
      name: parsed.data.name,
      categoryId: parsed.data.categoryId,
      shortDescription: parsed.data.shortDescription,
      fullDescription: parsed.data.fullDescription || parsed.data.shortDescription,
      benefits: parsed.data.benefits.filter(Boolean),
      availableInfo:
        parsed.data.availableInfo ||
        'Contact KP Services by phone, WhatsApp, or enquiry form for details and availability.',
      image: safeImageSrc(parsed.data.image),
      gallery: parsed.data.gallery.map((g) => safeImageSrc(g)).filter(Boolean),
      icon: parsed.data.icon,
      featured: parsed.data.featured,
      active: parsed.data.active,
      published: parsed.data.published,
      order: parsed.data.order || db.services.length + 1,
      buttonText: parsed.data.buttonText || 'Enquiry Now',
      enquiryLink: parsed.data.enquiryLink
        ? safeHref(parsed.data.enquiryLink, `/contact?service=${encodeURIComponent(parsed.data.name)}`)
        : `/contact?service=${encodeURIComponent(parsed.data.name)}`,
      createdAt: now,
      updatedAt: now,
    };
    db.services.push(service);
    db.services.sort((a, b) => a.order - b.order);
    return service;
  });
  return NextResponse.json({ ok: true, service: created });
}

export async function PUT(req: NextRequest) {
  if (!requireAdmin(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const body = await req.json().catch(() => null);
  const parsed = serviceSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid service update' }, { status: 400 });
  }
  if (!parsed.data.id) {
    return NextResponse.json({ error: 'Service id is required for update' }, { status: 400 });
  }
  const updated = await mutateDb((db) => {
    const idx = db.services.findIndex((s) => s.id === parsed.data.id);
    if (idx === -1) return null;
    const otherSlugs = db.services.filter((s) => s.id !== parsed.data.id).map((s) => s.slug);
    const existing = db.services[idx];
    const requestedSlug = parsed.data.slug?.trim();
    const slug =
      requestedSlug && requestedSlug !== existing.slug
        ? generateUniqueSlug(requestedSlug, otherSlugs)
        : existing.name !== parsed.data.name && !requestedSlug
        ? generateUniqueSlug(parsed.data.name, otherSlugs)
        : existing.slug;

    db.services[idx] = {
      ...existing,
      slug,
      name: parsed.data.name,
      categoryId: parsed.data.categoryId,
      shortDescription: parsed.data.shortDescription,
      fullDescription: parsed.data.fullDescription || parsed.data.shortDescription,
      benefits: parsed.data.benefits.filter(Boolean),
      availableInfo: parsed.data.availableInfo,
      image: safeImageSrc(parsed.data.image),
      gallery: parsed.data.gallery.map((g) => safeImageSrc(g)).filter(Boolean),
      icon: parsed.data.icon,
      featured: parsed.data.featured,
      active: parsed.data.active,
      published: parsed.data.published,
      order: parsed.data.order,
      buttonText: parsed.data.buttonText || 'Enquiry Now',
      enquiryLink: parsed.data.enquiryLink
        ? safeHref(parsed.data.enquiryLink, `/contact?service=${encodeURIComponent(parsed.data.name)}`)
        : `/contact?service=${encodeURIComponent(parsed.data.name)}`,
      updatedAt: new Date().toISOString(),
    };
    db.services.sort((a, b) => a.order - b.order);
    return db.services[idx];
  });
  if (!updated) return NextResponse.json({ error: 'Service not found' }, { status: 404 });
  return NextResponse.json({ ok: true, service: updated });
}

export async function DELETE(req: NextRequest) {
  if (!requireAdmin(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const id = req.nextUrl.searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Service id required' }, { status: 400 });
  const deleted = await mutateDb((db) => {
    const exists = db.services.some((s) => s.id === id);
    if (!exists) return false;
    db.services = db.services.filter((s) => s.id !== id);
    return true;
  });
  if (!deleted) return NextResponse.json({ error: 'Service not found' }, { status: 404 });
  return NextResponse.json({ ok: true });
}
