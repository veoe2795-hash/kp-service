import { NextResponse } from 'next/server';
import { getAdminAuthStatus } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  const status = getAdminAuthStatus();
  return NextResponse.json(status, {
    headers: { 'Cache-Control': 'no-store' },
  });
}
