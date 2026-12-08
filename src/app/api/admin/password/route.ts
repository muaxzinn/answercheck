import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getBootstrapAdminPassword, getDb } from '@/lib/server/db';
import { getClientIp, readAdminSession } from '@/lib/server/http';
import { changeAdminPassword, logAudit, verifyAdminPassword } from '@/lib/server/service';

const ChangePwSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(6, 'รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัวอักษร').max(128),
});

export async function POST(request: Request) {
  const session = await readAdminSession();
  if (!session) return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'ข้อมูลไม่ถูกต้อง' }, { status: 400 });
  }

  const parsed = ChangePwSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message || 'ข้อมูลไม่ถูกต้อง' },
      { status: 400 }
    );
  }

  const db = await getDb();
  const bootstrapPw = await getBootstrapAdminPassword();
  const valid = await verifyAdminPassword(db, parsed.data.currentPassword, bootstrapPw);
  if (!valid) {
    return NextResponse.json({ ok: false, error: 'รหัสผ่านปัจจุบันไม่ถูกต้อง' }, { status: 403 });
  }

  await changeAdminPassword(db, parsed.data.newPassword);
  await logAudit(db, {
    eventType: 'admin_password_changed',
    actor: 'admin',
    ip: getClientIp(request),
  });

  return NextResponse.json({ ok: true });
}
