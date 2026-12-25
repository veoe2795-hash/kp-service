import { NextRequest, NextResponse } from 'next/server';
import {
  checkRateLimit,
  createSessionToken,
  getAdminAuthStatus,
  getClientIp,
  hashPassword,
} from '@/lib/auth';
import { mutateDb } from '@/lib/db';
import { adminSetupSchema } from '@/lib/validators';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    if (!checkRateLimit(`setup:${ip}`, 10, 60_000)) {
      return NextResponse.json({ error: 'Too many requests. Please wait a moment.' }, { status: 429 });
    }

    const status = getAdminAuthStatus();
    if (status.envConfigured) {
      return NextResponse.json(
        { error: 'Admin account is already configured via environment variables.' },
        { status: 403 }
      );
    }
    if (status.initialized) {
      return NextResponse.json(
        { error: 'Admin account has already been set up. Please sign in.' },
        { status: 403 }
      );
    }

    const body = await req.json().catch(() => null);
    const parsed = adminSetupSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid setup fields' },
        { status: 400 }
      );
    }

    const { hash, salt } = hashPassword(parsed.data.password);
    let claimedUsername = parsed.data.username;

    const alreadyClaimed = await mutateDb((db) => {
      if (db.adminAuth && db.adminAuth.passwordHash) {
        return true;
      }
      db.adminAuth = {
        username: parsed.data.username,
        passwordHash: hash,
        salt,
        updatedAt: new Date().toISOString(),
      };
      claimedUsername = db.adminAuth.username;
      return false;
    });

    if (alreadyClaimed) {
      return NextResponse.json(
        { error: 'Admin account has already been set up. Please sign in.' },
        { status: 403 }
      );
    }

    const token = createSessionToken(claimedUsername);
    return NextResponse.json({ ok: true, username: claimedUsername, token });
  } catch {
    return NextResponse.json({ error: 'Unable to complete admin setup' }, { status: 500 });
  }
}
