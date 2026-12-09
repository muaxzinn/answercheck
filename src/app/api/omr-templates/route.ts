import { NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { getUniversalOmrTemplates } from '@/lib/server/service';

export async function GET() {
  try {
    const db = await getDb();
    const templates = await getUniversalOmrTemplates(db);
    return NextResponse.json({
      ok: true,
      templates: templates.filter((t) => t.active),
    });
  } catch {
    return NextResponse.json({ ok: false, error: 'ไม่สามารถโหลดกระดาษคำตอบส่วนกลางได้' }, { status: 500 });
  }
}
