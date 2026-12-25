import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { mutateDb } from '@/lib/db';
import { createId, safeImageSrc } from '@/lib/helpers';
import { gallerySchema } from '@/lib/validators';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  if (!requireAdmin(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const body = await req.json().catch(() => null);
  const parsed = gallerySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid gallery item' }, { status: 400 });
  }
  const image = safeImageSrc(parsed.data.image);
  if (!image) return NextResponse.json({ error: 'Invalid image URL' }, { status: 400 });
  const created = await mutateDb((db) => {
    const item = {
      id: createId('gal'),
      title: parsed.data.title,
      caption: parsed.data.caption,
      category: parsed.data.category,
      image,
      order: parsed.data.order || db.gallery.length + 1,
      published: parsed.data.published,
      createdAt: new Date().toISOString(),
    };
    db.gallery.push(item);
    db.gallery.sort((a, b) => a.order - b.order);
    return item;
  });
  return NextResponse.json({ ok: true, item: created });
}

export async function PUT(req: NextRequest) {
  if (!requireAdmin(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const body = await req.json().catch(() => null);
  const parsed = gallerySchema.safeParse(body);
  if (!parsed.success || !parsed.data.id) {
    return NextResponse.json({ error: 'Invalid gallery update' }, { status: 400 });
  }
  const image = safeImageSrc(parsed.data.image);
  if (!image) return NextResponse.json({ error: 'Invalid image URL' }, { status: 400 });
  const updated = await mutateDb((db) => {
    const idx = db.gallery.findIndex((g) => g.id === parsed.data.id);
    if (idx === -1) return null;
    db.gallery[idx] = {
      ...db.gallery[idx],
      title: parsed.data.title,
      caption: parsed.data.caption,
      category: parsed.data.category,
      image,
      order: parsed.data.order,
      published: parsed.data.published,
    };
    db.gallery.sort((a, b) => a.order - b.order);
    return db.gallery[idx];
  });
  if (!updated) return NextResponse.json({ error: 'Gallery item not found' }, { status: 404 });
  return NextResponse.json({ ok: true, item: updated });
}

export async function DELETE(req: NextRequest) {
  if (!requireAdmin(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const id = req.nextUrl.searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Gallery id required' }, { status: 400 });
  const deleted = await mutateDb((db) => {
    const exists = db.gallery.some((g) => g.id === id);
    if (!exists) return false;
    db.gallery = db.gallery.filter((g) => g.id !== id);
    return true;
  });
  if (!deleted) return NextResponse.json({ error: 'Gallery item not found' }, { status: 404 });
  return NextResponse.json({ ok: true });
}
