import fs from 'fs';
import path from 'path';
import { NextRequest, NextResponse } from 'next/server';
import { getUploadDir } from '@/lib/db';

export const dynamic = 'force-dynamic';

const EXT_TO_MIME: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
};

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ filename: string }> }
) {
  const { filename } = await context.params;
  if (!filename || !/^[a-zA-Z0-9._-]+$/.test(filename)) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }
  const uploadDir = getUploadDir();
  const filePath = path.resolve(uploadDir, filename);
  if (!filePath.startsWith(uploadDir + path.sep) || !fs.existsSync(filePath)) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }
  const ext = path.extname(filename).toLowerCase();
  const mime = EXT_TO_MIME[ext];
  if (!mime) {
    return NextResponse.json({ error: 'Unsupported media type' }, { status: 400 });
  }
  const data = fs.readFileSync(filePath);
  return new NextResponse(data, {
    headers: {
      'Content-Type': mime,
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
