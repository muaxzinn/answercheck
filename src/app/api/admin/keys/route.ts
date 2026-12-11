import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getDb } from '@/lib/server/db';
import { getClientIp, readAdminSession } from '@/lib/server/http';
import { createAccessKeys, listAccessKeys, logAudit } from '@/lib/server/service';

const CreateKeySchema = z.object({
  prefix: z.string().max(6).optional(),
  label: z.string().max(80).optional(),
  mode: z.enum(['single', 'multi', 'unlimited']),
  maxDevices: z.number().int().min(1).max(100).optional(),
  tier: z.enum(['standard', 'pro', 'beta', 'admin']).default('standard'),
  expiryMode: z.enum(['lifetime', 'fixed_date', 'from_activation']),
  durationDays: z.number().int().min(1).max(3650).nullable().optional(),
  expiresAt: z.string().nullable().optional(),
  count: z.number().int().min(1).max(50).default(1),
});

export async function GET() {
  const session = await readAdminSession();
  if (!session) return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });

  const db = await getDb();
  const keys = await listAccessKeys(db);
  return NextResponse.json({ ok: true, keys });
}

export async function POST(request: Request) {
  const session = await readAdminSession();
  if (!session) return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'ข้อมูลไม่ถูกต้อง' }, { status: 400 });
  }

  const parsed = CreateKeySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message || 'ข้อมูลสร้างคีย์ไม่ถูกต้อง' },
      { status: 400 }
    );
  }

  const db = await getDb();
  const created = await createAccessKeys(db, parsed.data);

  await logAudit(db, {
    eventType: 'key_created',
    actor: 'admin',
    ip: getClientIp(request),
    detail: {
      count: created.length,
      mode: parsed.data.mode,
      tier: parsed.data.tier,
      expiryMode: parsed.data.expiryMode,
    },
  });

  return NextResponse.json({ ok: true, created });
}
