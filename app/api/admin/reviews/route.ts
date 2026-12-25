import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { mutateDb } from '@/lib/db';
import { createId, safeImageSrc } from '@/lib/helpers';
import { reviewSchema } from '@/lib/validators';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  if (!requireAdmin(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const body = await req.json().catch(() => null);
  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid review data' }, { status: 400 });
  }
  const now = new Date().toISOString();
  const created = await mutateDb((db) => {
    if (!Array.isArray(db.reviews)) db.reviews = [];
    const item = {
      id: createId('rev'),
      customerName: parsed.data.customerName,
      roleOrLocation: parsed.data.roleOrLocation || '',
      rating: parsed.data.rating,
      comment: parsed.data.comment,
      avatarUrl: safeImageSrc(parsed.data.avatarUrl),
      dateLabel: parsed.data.dateLabel || '',
      published: parsed.data.published,
      order: parsed.data.order || db.reviews.length + 1,
      createdAt: now,
    };
    db.reviews.push(item);
    db.reviews.sort((a, b) => a.order - b.order);
    return item;
  });
  return NextResponse.json({ ok: true, review: created });
}

export async function PUT(req: NextRequest) {
  if (!requireAdmin(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const body = await req.json().catch(() => null);
  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success || !parsed.data.id) {
    return NextResponse.json({ error: parsed.error?.issues[0]?.message || 'Review id required' }, { status: 400 });
  }
  const updated = await mutateDb((db) => {
    if (!Array.isArray(db.reviews)) db.reviews = [];
    const idx = db.reviews.findIndex((r) => r.id === parsed.data.id);
    if (idx === -1) return null;
    db.reviews[idx] = {
      ...db.reviews[idx],
      customerName: parsed.data.customerName,
      roleOrLocation: parsed.data.roleOrLocation || '',
      rating: parsed.data.rating,
      comment: parsed.data.comment,
      avatarUrl: safeImageSrc(parsed.data.avatarUrl),
      dateLabel: parsed.data.dateLabel || '',
      published: parsed.data.published,
      order: parsed.data.order,
    };
    db.reviews.sort((a, b) => a.order - b.order);
    return db.reviews[idx];
  });
  if (!updated) return NextResponse.json({ error: 'Review not found' }, { status: 404 });
  return NextResponse.json({ ok: true, review: updated });
}

export async function DELETE(req: NextRequest) {
  if (!requireAdmin(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const id = req.nextUrl.searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Review id required' }, { status: 400 });
  const deleted = await mutateDb((db) => {
    if (!Array.isArray(db.reviews)) return false;
    const exists = db.reviews.some((r) => r.id === id);
    if (!exists) return false;
    db.reviews = db.reviews.filter((r) => r.id !== id);
    return true;
  });
  if (!deleted) return NextResponse.json({ error: 'Review not found' }, { status: 404 });
  return NextResponse.json({ ok: true });
}
