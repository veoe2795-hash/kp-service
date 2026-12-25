import crypto from 'crypto';
import type { NextRequest } from 'next/server';
import { getDb } from './db';

const globalForAuth = globalThis as unknown as {
  __kpSessionSecret?: string;
  __kpRateLimits?: Map<string, number[]>;
};

function getSessionSecret(): string {
  if (process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16) {
    return process.env.SESSION_SECRET;
  }
  if (!globalForAuth.__kpSessionSecret) {
    globalForAuth.__kpSessionSecret = crypto.randomBytes(32).toString('hex');
  }
  return globalForAuth.__kpSessionSecret;
}

export function hashPassword(password: string, existingSalt?: string): { hash: string; salt: string } {
  const salt = existingSalt || crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { hash, salt };
}

export function verifyPassword(password: string, expectedHash: string, salt: string): boolean {
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHash, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export function isEnvAdminConfigured(): boolean {
  return Boolean(process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD.trim().length > 0);
}

export function getAdminAuthStatus(): { initialized: boolean; envConfigured: boolean } {
  const envConfigured = isEnvAdminConfigured();
  const db = getDb();
  const initialized = envConfigured || Boolean(db.adminAuth && db.adminAuth.passwordHash);
  return { initialized, envConfigured };
}

export function verifyAdminCredentials(username: string, password: string): boolean {
  const cleanUser = username.trim().toLowerCase();
  if (!cleanUser || !password) return false;

  if (isEnvAdminConfigured()) {
    const envUser = (process.env.ADMIN_USERNAME || 'admin').trim().toLowerCase();
    const envPass = process.env.ADMIN_PASSWORD!;
    const userBuf = Buffer.from(cleanUser);
    const expectedUserBuf = Buffer.from(envUser);
    const userMatch =
      userBuf.length === expectedUserBuf.length && crypto.timingSafeEqual(userBuf, expectedUserBuf);

    const passHash = crypto.createHash('sha256').update(password).digest();
    const expectedPassHash = crypto.createHash('sha256').update(envPass).digest();
    const passMatch = crypto.timingSafeEqual(passHash, expectedPassHash);
    return userMatch && passMatch;
  }

  const db = getDb();
  if (!db.adminAuth) return false;
  if (cleanUser !== db.adminAuth.username.trim().toLowerCase()) return false;
  return verifyPassword(password, db.adminAuth.passwordHash, db.adminAuth.salt);
}

export interface SessionPayload {
  sub: string;
  iat: number;
  exp: number;
}

const SESSION_TTL_SECONDS = 60 * 60 * 24; // 24 hours

function sign(data: string): string {
  return crypto.createHmac('sha256', getSessionSecret()).update(data).digest('base64url');
}

export function createSessionToken(username: string): string {
  const nowSec = Math.floor(Date.now() / 1000);
  const payload: SessionPayload = {
    sub: username,
    iat: nowSec,
    exp: nowSec + SESSION_TTL_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = sign(encoded);
  return `${encoded}.${signature}`;
}

export function verifySessionToken(token: string | null | undefined): SessionPayload | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, providedSig] = parts;
  if (!encoded || !providedSig) return null;

  const expectedSig = sign(encoded);
  const a = Buffer.from(providedSig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as SessionPayload;
    if (!payload.sub || typeof payload.exp !== 'number') return null;
    if (payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}

export function requireAdmin(req: NextRequest): SessionPayload | null {
  const authHeader = req.headers.get('authorization');
  if (authHeader && authHeader.toLowerCase().startsWith('bearer ')) {
    const token = authHeader.slice(7).trim();
    return verifySessionToken(token);
  }
  return null;
}

export function checkRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  if (!globalForAuth.__kpRateLimits) {
    globalForAuth.__kpRateLimits = new Map<string, number[]>();
  }
  const map = globalForAuth.__kpRateLimits;
  const now = Date.now();
  const windowStart = now - windowMs;
  const existing = (map.get(key) || []).filter((t) => t > windowStart);
  if (existing.length >= maxRequests) {
    map.set(key, existing);
    return false;
  }
  existing.push(now);
  map.set(key, existing);
  return true;
}

export function getClientIp(req: NextRequest): string {
  const fwd = req.headers.get('x-forwarded-for');
  if (fwd) return fwd.split(',')[0].trim();
  return req.headers.get('x-real-ip') || 'local';
}
