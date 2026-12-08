import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getBootstrapAdminPassword, getDb } from '@/lib/server/db';
import { getClientIp, setAdminSessionCookie } from '@/lib/server/http';
import { checkRateLimit, logAudit, verifyAdminPassword } from '@/lib/server/service';

const LoginSchema = z.object({
  password: z.string().min(1).max(128),
});

export async function POST(request: Request) {
  const ip = getClientIp(request);
  if (!checkRateLimit(`admin-login:${ip}`, 10, 60_000)) {
    return NextResponse.json(
      { ok: false, error: 'ลองเข้าสู่ระบบบ่อยเกินไป กรุณารอ 1 นาที' },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'ข้อมูลไม่ถูกต้อง' }, { status: 400 });
  }

  const parsed = LoginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: 'กรุณากรอกรหัสผ่าน' }, { status: 400 });
  }

  const db = await getDb();
  const bootstrapPw = await getBootstrapAdminPassword();
  const ok = await verifyAdminPassword(db, parsed.data.password, bootstrapPw);

  if (!ok) {
    await logAudit(db, { eventType: 'admin_login_failed', actor: 'admin', ip });
    return NextResponse.json({ ok: false, error: 'รหัสผ่านแอดมินไม่ถูกต้อง' }, { status: 401 });
  }

  await logAudit(db, { eventType: 'admin_login', actor: 'admin', ip });
  const res = NextResponse.json({ ok: true });
  await setAdminSessionCookie(res);
  return res;
}
