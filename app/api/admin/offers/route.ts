import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { mutateDb } from '@/lib/db';
import { createId, safeImageSrc } from '@/lib/helpers';
import { offerSchema } from '@/lib/validators';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  if (!requireAdmin(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const body = await req.json().catch(() => null);
  const parsed = offerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid offer' }, { status: 400 });
  }
  const created = await mutateDb((db) => {
    const item = {
      id: createId('ofr'),
      title: parsed.data.title,
      description: parsed.data.description,
      image: safeImageSrc(parsed.data.image),
      validUntil: parsed.data.validUntil || '',
      badgeText: parsed.data.badgeText || '',
      active: parsed.data.active,
      published: parsed.data.published,
      order: parsed.data.order || db.offers.length + 1,
      createdAt: new Date().toISOString(),
    };
    db.offers.push(item);
    db.offers.sort((a, b) => a.order - b.order);
    return item;
  });
  return NextResponse.json({ ok: true, offer: created });
}

export async function PUT(req: NextRequest) {
  if (!requireAdmin(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const body = await req.json().catch(() => null);
  const parsed = offerSchema.safeParse(body);
  if (!parsed.success || !parsed.data.id) {
    return NextResponse.json({ error: 'Invalid offer update' }, { status: 400 });
  }
  const updated = await mutateDb((db) => {
    const idx = db.offers.findIndex((o) => o.id === parsed.data.id);
    if (idx === -1) return null;
    db.offers[idx] = {
      ...db.offers[idx],
      title: parsed.data.title,
      description: parsed.data.description,
      image: safeImageSrc(parsed.data.image),
      validUntil: parsed.data.validUntil || '',
      badgeText: parsed.data.badgeText || '',
      active: parsed.data.active,
      published: parsed.data.published,
      order: parsed.data.order,
    };
    db.offers.sort((a, b) => a.order - b.order);
    return db.offers[idx];
  });
  if (!updated) return NextResponse.json({ error: 'Offer not found' }, { status: 404 });
  return NextResponse.json({ ok: true, offer: updated });
}

export async function DELETE(req: NextRequest) {
  if (!requireAdmin(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const id = req.nextUrl.searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Offer id required' }, { status: 400 });
  const deleted = await mutateDb((db) => {
    const exists = db.offers.some((o) => o.id === id);
    if (!exists) return false;
    db.offers = db.offers.filter((o) => o.id !== id);
    return true;
  });
  if (!deleted) return NextResponse.json({ error: 'Offer not found' }, { status: 404 });
  return NextResponse.json({ ok: true });
}
