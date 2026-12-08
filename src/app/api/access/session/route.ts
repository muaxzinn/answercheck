import { NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { evaluateFeatureFlags } from '@/lib/server/flags';
import { clearCookie, readStudentSession, STUDENT_COOKIE } from '@/lib/server/http';
import { getSiteSettings, verifyActiveSessionKey } from '@/lib/server/service';

export async function GET() {
  const db = await getDb();
  const [session, siteSettings] = await Promise.all([readStudentSession(), getSiteSettings(db)]);

  if (!session || !session.keyId || !session.deviceIdHash) {
    const { flags } = await evaluateFeatureFlags(db);
    return NextResponse.json({
      authenticated: false,
      flags,
      siteSettings,
    });
  }

  const check = await verifyActiveSessionKey(db, session.keyId, session.deviceIdHash);
  if (!check.valid || !check.key) {
    const { flags } = await evaluateFeatureFlags(db);
    const res = NextResponse.json({
      authenticated: false,
      reason: check.reason,
      flags,
      siteSettings,
    });
    clearCookie(res, STUDENT_COOKIE);
    return res;
  }

  const { flags } = await evaluateFeatureFlags(db, {
    targetingKey: check.key.id,
    tier: check.key.tier,
    mode: check.key.mode,
  });

  return NextResponse.json({
    authenticated: true,
    key: {
      id: check.key.id,
      codePreview: check.key.code_preview,
      label: check.key.label,
      mode: check.key.mode,
      tier: check.key.tier,
      expiresAt: check.key.expires_at,
    },
    flags,
    siteSettings,
  });
}
