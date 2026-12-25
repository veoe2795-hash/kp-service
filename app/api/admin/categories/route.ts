import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { mutateDb } from '@/lib/db';
import { createId, generateUniqueSlug, safeImageSrc } from '@/lib/helpers';
import { categorySchema } from '@/lib/validators';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  if (!requireAdmin(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const body = await req.json().catch(() => null);
  const parsed = categorySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid category data' }, { status: 400 });
  }
  const created = await mutateDb((db) => {
    const slug = generateUniqueSlug(
      parsed.data.name,
      db.categories.map((c) => c.slug)
    );
    const cat = {
      id: createId('cat'),
      slug,
      name: parsed.data.name,
      shortName: parsed.data.shortName,
      description: parsed.data.description,
      icon: parsed.data.icon,
      image: safeImageSrc(parsed.data.image),
      accentColor: parsed.data.accentColor,
      order: parsed.data.order || db.categories.length + 1,
      enabled: parsed.data.enabled,
      showInStrip: parsed.data.showInStrip,
    };
    db.categories.push(cat);
    db.categories.sort((a, b) => a.order - b.order);
    return cat;
  });
  return NextResponse.json({ ok: true, category: created });
}

export async function PUT(req: NextRequest) {
  if (!requireAdmin(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const body = await req.json().catch(() => null);
  const parsed = categorySchema.safeParse(body);
  if (!parsed.success || !parsed.data.id) {
    return NextResponse.json({ error: 'Invalid category update payload' }, { status: 400 });
  }
  const updated = await mutateDb((db) => {
    const idx = db.categories.findIndex((c) => c.id === parsed.data.id);
    if (idx === -1) return null;
    const otherSlugs = db.categories.filter((c) => c.id !== parsed.data.id).map((c) => c.slug);
    const slug =
      db.categories[idx].name === parsed.data.name
        ? db.categories[idx].slug
        : generateUniqueSlug(parsed.data.name, otherSlugs);
    db.categories[idx] = {
      ...db.categories[idx],
      slug,
      name: parsed.data.name,
      shortName: parsed.data.shortName,
      description: parsed.data.description,
      icon: parsed.data.icon,
      image: safeImageSrc(parsed.data.image),
      accentColor: parsed.data.accentColor,
      order: parsed.data.order,
      enabled: parsed.data.enabled,
      showInStrip: parsed.data.showInStrip,
    };
    db.categories.sort((a, b) => a.order - b.order);
    return db.categories[idx];
  });
  if (!updated) return NextResponse.json({ error: 'Category not found' }, { status: 404 });
  return NextResponse.json({ ok: true, category: updated });
}

export async function DELETE(req: NextRequest) {
  if (!requireAdmin(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const id = req.nextUrl.searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Category id required' }, { status: 400 });
  const deleted = await mutateDb((db) => {
    const exists = db.categories.some((c) => c.id === id);
    if (!exists) return false;
    db.categories = db.categories.filter((c) => c.id !== id);
    return true;
  });
  if (!deleted) return NextResponse.json({ error: 'Category not found' }, { status: 404 });
  return NextResponse.json({ ok: true });
}
