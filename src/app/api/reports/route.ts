import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getDb } from '@/lib/server/db';
import { getClientIp, readStudentSession } from '@/lib/server/http';
import { createUserReport } from '@/lib/server/reports';
import { checkRateLimit, logAudit } from '@/lib/server/service';

const ReportSchema = z.object({
  kind: z.enum(['key_errata', 'feedback', 'bug', 'book_request']).default('feedback'),
  subjectTitle: z.string().max(180).optional(),
  chapterTitle: z.string().max(180).optional(),
  catalogBookId: z.string().max(80).nullable().optional(),
  catalogChapterId: z.string().max(80).nullable().optional(),
  questionNum: z.number().int().min(1).max(200).nullable().optional(),
  currentAnswer: z.string().max(24).optional(),
  suggestedAnswer: z.string().max(24).optional(),
  message: z.string().min(3, 'กรุณากรอกรายละเอียดอย่างน้อย 3 ตัวอักษร').max(1200),
  contactInfo: z.string().max(120).optional(),
});

export async function POST(request: Request) {
  const session = await readStudentSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: 'กรุณาเข้าสู่ระบบก่อนส่งรายงาน' }, { status: 401 });
  }

  const ip = getClientIp(request);
  const limit = checkRateLimit(`report:${ip}`, 10, 60_000 * 10);
  if (!limit) {
    return NextResponse.json(
      { ok: false, error: 'ส่งข้อความบ่อยเกินไป กรุณารอสักครู่แล้วลองใหม่' },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'ข้อมูลไม่ถูกต้อง' }, { status: 400 });
  }

  const parsed = ReportSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message || 'ข้อมูลรายงานไม่ถูกต้อง' },
      { status: 400 }
    );
  }

  const db = await getDb();
  let keyLabel = '';
  if (session.keyId) {
    const keyRow = await db.first<{ code_preview: string; label: string }>(
      'SELECT code_preview, label FROM access_keys WHERE id = ?',
      [session.keyId]
    );
    if (keyRow) {
      keyLabel = keyRow.label ? `${keyRow.code_preview} (${keyRow.label})` : keyRow.code_preview;
    }
  }

  const report = await createUserReport(db, {
    ...parsed.data,
    reporterKeyLabel: keyLabel,
  });

  await logAudit(db, {
    eventType: 'user_report_submitted',
    actor: keyLabel || 'student',
    targetId: report.id,
    ip,
    detail: { kind: report.kind, questionNum: report.questionNum },
  });

  return NextResponse.json({ ok: true, report });
}
