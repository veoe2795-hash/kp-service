import { NextResponse } from 'next/server';
import { getPublicPayload } from '@/lib/db';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  try {
    const payload = getPublicPayload();
    return NextResponse.json(payload, {
      headers: {
        'Cache-Control': 'no-store, max-age=0',
      },
    });
  } catch {
    return NextResponse.json({ error: 'Unable to load website data' }, { status: 500 });
  }
}
