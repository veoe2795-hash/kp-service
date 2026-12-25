import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit, getClientIp } from '@/lib/auth';
import { getDb, mutateDb } from '@/lib/db';
import { createId, formatIST, normalizePhoneDigits } from '@/lib/helpers';
import { enquirySchema } from '@/lib/validators';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    if (!checkRateLimit(`enquiry:${ip}`, 8, 60_000)) {
      return NextResponse.json(
        { error: 'Too many enquiry requests. Please wait a minute and try again.' },
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
    }

    const parsed = enquirySchema.safeParse(body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message || 'Please check the enquiry fields.';
      return NextResponse.json({ error: firstIssue }, { status: 400 });
    }

    const data = parsed.data;
    if (data.website_hp) {
      return NextResponse.json({ error: 'Submission rejected' }, { status: 400 });
    }

    const cleanPhone = normalizePhoneDigits(data.mobile);
    if (cleanPhone.length < 8) {
      return NextResponse.json({ error: 'Please enter a valid mobile number.' }, { status: 400 });
    }

    // Prevent duplicate spam within 60 seconds
    const currentDb = getDb();
    const sixtySecondsAgo = Date.now() - 60_000;
    const isDuplicate = currentDb.enquiries.some((item) => {
      const itemTime = new Date(item.createdAt).getTime();
      return (
        itemTime > sixtySecondsAgo &&
        normalizePhoneDigits(item.mobile) === cleanPhone &&
        item.serviceName.toLowerCase() === data.serviceName.toLowerCase()
      );
    });

    if (isDuplicate) {
      return NextResponse.json(
        { error: 'You already submitted this enquiry moments ago. We have received it.' },
        { status: 409 }
      );
    }

    const nowDate = new Date();
    const created = await mutateDb((db) => {
      const item = {
        id: createId('enq'),
        fullName: data.fullName,
        mobile: data.mobile,
        email: data.email || '',
        serviceId: data.serviceId || '',
        serviceName: data.serviceName,
        message: data.message || '',
        status: 'New' as const,
        createdAt: nowDate.toISOString(),
        createdAtIST: formatIST(nowDate),
        sourcePage: data.sourcePage || '',
      };
      db.enquiries.unshift(item);
      if (db.enquiries.length > 5000) {
        db.enquiries = db.enquiries.slice(0, 5000);
      }
      return item;
    });

    return NextResponse.json({
      ok: true,
      message: 'Thank you! Your enquiry has been received by KP Services. We will contact you shortly.',
      enquiryId: created.id,
      createdAtIST: created.createdAtIST,
    });
  } catch {
    return NextResponse.json({ error: 'Failed to submit enquiry. Please try again.' }, { status: 500 });
  }
}
