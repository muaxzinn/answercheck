import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getDb } from '@/lib/server/db';
import { evaluateFeatureFlags } from '@/lib/server/flags';
import { getClientIp, setStudentSessionCookie } from '@/lib/server/http';
import { activateAccessKey, checkRateLimit, getSiteSettings, logAudit } from '@/lib/server/service';

const ActivateSchema = z.object({
  code: z.string().min(3).max(64),
  deviceId: z.string().min(4).max(128),
  deviceLabel: z.string().max(120).optional(),
});

export async function POST(request: Request) {
  const ip = getClientIp(request);
  if (!checkRateLimit(`activate:${ip}`, 20, 60_000)) {
    return NextResponse.json(
      { ok: false, error: 'ลองกรอกรหัสบ่อยเกินไป กรุณารอสักครู่แล้วลองใหม่' },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'ข้อมูลคำขอไม่ถูกต้อง' }, { status: 400 });
  }

  const parsed = ActivateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: 'กรุณากรอกรหัสการเข้าใช้งานให้ครบถ้วน' }, { status: 400 });
  }

  const db = await getDb();
  const ua = request.headers.get('user-agent') || '';
  const deviceLabel = parsed.data.deviceLabel || ua.slice(0, 80) || 'Browser';

  const result = await activateAccessKey(db, parsed.data.code, parsed.data.deviceId, deviceLabel);

  if (!result.ok || !result.key || !result.deviceIdHash) {
    await logAudit(db, {
      eventType: 'key_rejected',
      actor: 'student',
      ip,
      detail: { reason: result.errorCode || 'invalid' },
    });
    return NextResponse.json(
      { ok: false, error: result.error, errorCode: result.errorCode },
      { status: 403 }
    );
  }

  await logAudit(db, {
    eventType: 'key_activated',
    actor: result.key.code_preview,
    targetId: result.key.id,
    ip,
    detail: { mode: result.key.mode, tier: result.key.tier, deviceLabel },
  });

  const [{ flags }, siteSettings] = await Promise.all([
    evaluateFeatureFlags(db, {
      targetingKey: result.key.id,
      tier: result.key.tier,
      mode: result.key.mode,
    }),
    getSiteSettings(db),
  ]);

  const res = NextResponse.json({
    ok: true,
    key: {
      id: result.key.id,
      codePreview: result.key.code_preview,
      label: result.key.label,
      mode: result.key.mode,
      tier: result.key.tier,
      expiresAt: result.key.expires_at,
    },
    flags,
    siteSettings,
  });

  await setStudentSessionCookie(res, {
    keyId: result.key.id,
    deviceIdHash: result.deviceIdHash,
    tier: result.key.tier,
    mode: result.key.mode,
  });

  return res;
}
