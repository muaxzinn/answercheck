import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getDb } from '@/lib/server/db';
import { getClientIp, readAdminSession } from '@/lib/server/http';
import { getSiteSettings, logAudit, updateSiteSettings } from '@/lib/server/service';

const SettingsSchema = z.object({
  appName: z.string().min(1).max(60).optional(),
  appTagline: z.string().max(160).optional(),
  announcementEnabled: z.boolean().optional(),
  announcementText: z.string().max(300).optional(),
  announcementTone: z.enum(['info', 'success', 'warning']).optional(),
  lockScreenTitle: z.string().max(120).optional(),
  lockScreenSubtitle: z.string().max(240).optional(),
  contactLabel: z.string().max(120).optional(),
  contactUrl: z.string().max(300).optional(),
  defaultAccent: z.enum(['indigo', 'emerald', 'sky', 'rose', 'amber']).optional(),
  defaultDarkMode: z.boolean().optional(),
});

export async function GET() {
  const session = await readAdminSession();
  if (!session) return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });

  const db = await getDb();
  const settings = await getSiteSettings(db);
  return NextResponse.json({ ok: true, settings });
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

  const parsed = SettingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: 'รูปแบบการตั้งค่าไม่ถูกต้อง' }, { status: 400 });
  }

  const db = await getDb();
  const settings = await updateSiteSettings(db, parsed.data);
  await logAudit(db, {
    eventType: 'settings_updated',
    actor: 'admin',
    ip: getClientIp(request),
  });

  return NextResponse.json({ ok: true, settings });
}
