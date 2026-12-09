import { NextResponse } from 'next/server';
import {
  DEFAULT_UNIVERSAL_OMR_TEMPLATES,
  UniversalOmrTemplateListSchema,
} from '@/lib/omr/universal-presets';
import { getDb } from '@/lib/server/db';
import { getClientIp, readAdminSession } from '@/lib/server/http';
import {
  getUniversalOmrTemplates,
  logAudit,
  saveUniversalOmrTemplates,
} from '@/lib/server/service';

export async function GET() {
  const session = await readAdminSession();
  if (!session) return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });

  const db = await getDb();
  const templates = await getUniversalOmrTemplates(db);
  return NextResponse.json({ ok: true, templates });
}

export async function PUT(request: Request) {
  const session = await readAdminSession();
  if (!session) return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });

  let body: { templates?: unknown; reset?: boolean };
  try {
    body = (await request.json()) as { templates?: unknown; reset?: boolean };
  } catch {
    return NextResponse.json({ ok: false, error: 'ข้อมูลไม่ถูกต้อง' }, { status: 400 });
  }

  const db = await getDb();
  if (body.reset) {
    await saveUniversalOmrTemplates(db, DEFAULT_UNIVERSAL_OMR_TEMPLATES);
    await logAudit(db, {
      eventType: 'universal_omr_templates_reset',
      actor: 'admin',
      ip: getClientIp(request),
    });
    return NextResponse.json({ ok: true, templates: DEFAULT_UNIVERSAL_OMR_TEMPLATES });
  }

  const parsed = UniversalOmrTemplateListSchema.safeParse(body.templates);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message || 'รูปแบบข้อมูลกระดาษคำตอบไม่ถูกต้อง' },
      { status: 400 }
    );
  }

  await saveUniversalOmrTemplates(db, parsed.data);
  await logAudit(db, {
    eventType: 'universal_omr_templates_updated',
    actor: 'admin',
    detail: { count: parsed.data.length },
    ip: getClientIp(request),
  });

  return NextResponse.json({ ok: true, templates: parsed.data });
}
