import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { mutateDb } from '@/lib/db';
import { enquiryStatusSchema } from '@/lib/validators';

export const dynamic = 'force-dynamic';

export async function PATCH(req: NextRequest) {
  if (!requireAdmin(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const body = await req.json().catch(() => null);
  const parsed = enquiryStatusSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid status update' }, { status: 400 });
  }
  const updated = await mutateDb((db) => {
    const item = db.enquiries.find((e) => e.id === parsed.data.id);
    if (!item) return null;
    item.status = parsed.data.status;
    return item;
  });
  if (!updated) return NextResponse.json({ error: 'Enquiry not found' }, { status: 404 });
  return NextResponse.json({ ok: true, enquiry: updated });
}

export async function DELETE(req: NextRequest) {
  if (!requireAdmin(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const id = req.nextUrl.searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Enquiry id required' }, { status: 400 });
  const deleted = await mutateDb((db) => {
    const exists = db.enquiries.some((e) => e.id === id);
    if (!exists) return false;
    db.enquiries = db.enquiries.filter((e) => e.id !== id);
    return true;
  });
  if (!deleted) return NextResponse.json({ error: 'Enquiry not found' }, { status: 404 });
  return NextResponse.json({ ok: true });
}
