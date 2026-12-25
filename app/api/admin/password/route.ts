import { NextRequest, NextResponse } from 'next/server';
import {
  hashPassword,
  isEnvAdminConfigured,
  requireAdmin,
  verifyAdminCredentials,
} from '@/lib/auth';
import { mutateDb } from '@/lib/db';
import { changePasswordSchema } from '@/lib/validators';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const session = requireAdmin(req);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  if (isEnvAdminConfigured()) {
    return NextResponse.json(
      { error: 'Admin password is managed by the ADMIN_PASSWORD environment variable on this server.' },
      { status: 400 }
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = changePasswordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Invalid password details' },
      { status: 400 }
    );
  }

  if (!verifyAdminCredentials(session.sub, parsed.data.currentPassword)) {
    return NextResponse.json({ error: 'Current password is incorrect.' }, { status: 403 });
  }

  const { hash, salt } = hashPassword(parsed.data.newPassword);
  const newUsername = parsed.data.newUsername?.trim() || session.sub;

  await mutateDb((db) => {
    db.adminAuth = {
      username: newUsername,
      passwordHash: hash,
      salt,
      updatedAt: new Date().toISOString(),
    };
  });

  return NextResponse.json({ ok: true, username: newUsername, message: 'Admin credentials updated.' });
}
