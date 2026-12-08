import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getDb } from '@/lib/server/db';
import { evaluateFeatureFlags, setAdminFlagOverrides } from '@/lib/server/flags';
import { getClientIp, readAdminSession } from '@/lib/server/http';
import { logAudit } from '@/lib/server/service';

const FlagsSchema = z.object({
  overrides: z.record(z.string(), z.boolean()),
});

export async function GET() {
  const session = await readAdminSession();
  if (!session) return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });

  const db = await getDb();
  const result = await evaluateFeatureFlags(db);
  return NextResponse.json({ ok: true, ...result });
}

export async function PUT(request: Request) {
  const session = await readAdminSession();
  if (!session) return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'ข้อมูลไม่ถูกต้อง' }, { status: 400 });
  }

  const parsed = FlagsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: 'รูปแบบ Feature Flags ไม่ถูกต้อง' }, { status: 400 });
  }

  const db = await getDb();
  await setAdminFlagOverrides(db, parsed.data.overrides);
  const result = await evaluateFeatureFlags(db);
  await logAudit(db, {
    eventType: 'flags_updated',
    actor: 'admin',
    ip: getClientIp(request),
    detail: parsed.data.overrides,
  });

  return NextResponse.json({ ok: true, ...result });
}
