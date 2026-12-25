import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { escapeCsvCell } from '@/lib/helpers';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  if (!requireAdmin(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const db = getDb();
  const header = ['Enquiry ID', 'Full Name', 'Mobile', 'Email', 'Service', 'Status', 'Message', 'Submitted (IST)'];
  const rows = db.enquiries.map((e) => [
    e.id,
    e.fullName,
    e.mobile,
    e.email,
    e.serviceName,
    e.status,
    e.message,
    e.createdAtIST,
  ]);
  const csv = [header, ...rows].map((row) => row.map(escapeCsvCell).join(',')).join('\r\n');
  return new NextResponse(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="kp-services-enquiries-${new Date().toISOString().slice(0, 10)}.csv"`,
      'Cache-Control': 'no-store',
    },
  });
}
