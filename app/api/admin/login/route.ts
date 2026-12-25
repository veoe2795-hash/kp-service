import { NextRequest, NextResponse } from 'next/server';
import {
  checkRateLimit,
  createSessionToken,
  getAdminAuthStatus,
  getClientIp,
  verifyAdminCredentials,
} from '@/lib/auth';
import { adminLoginSchema } from '@/lib/validators';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    if (!checkRateLimit(`login:${ip}`, 10, 60_000)) {
      return NextResponse.json(
        { error: 'Too many login attempts. Please wait a minute and try again.' },
        { status: 429 }
      );
    }

    const status = getAdminAuthStatus();
    if (!status.initialized) {
      return NextResponse.json(
        { error: 'Admin account is not set up yet.' },
        { status: 400 }
      );
    }

    const body = await req.json().catch(() => null);
    const parsed = adminLoginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Please enter username and password.' }, { status: 400 });
    }

    const valid = verifyAdminCredentials(parsed.data.username, parsed.data.password);
    if (!valid) {
      return NextResponse.json({ error: 'Invalid username or password.' }, { status: 401 });
    }

    const token = createSessionToken(parsed.data.username.trim());
    return NextResponse.json({
      ok: true,
      username: parsed.data.username.trim(),
      token,
    });
  } catch {
    return NextResponse.json({ error: 'Login failed. Please try again.' }, { status: 500 });
  }
}
