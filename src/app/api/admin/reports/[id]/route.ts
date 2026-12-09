import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getDb } from '@/lib/server/db';
import { getClientIp, readAdminSession } from '@/lib/server/http';
import { deleteUserReport, updateUserReportStatus } from '@/lib/server/reports';
import { logAudit } from '@/lib/server/service';

const UpdateSchema = z.object({
  status: z.enum(['open', 'resolved', 'dismissed']),
  adminNote: z.string().max(600).optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await readAdminSession();
  if (!session) return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });

  const { id } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'ข้อมูลไม่ถูกต้อง' }, { status: 400 });
  }

  const parsed = UpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: 'สถานะไม่ถูกต้อง' }, { status: 400 });
  }

  const db = await getDb();
  const report = await updateUserReportStatus(db, id, parsed.data);
  if (!report) {
    return NextResponse.json({ ok: false, error: 'ไม่พบรายการรายงานนี้' }, { status: 404 });
  }

  await logAudit(db, {
    eventType: 'user_report_updated',
    actor: 'admin',
    targetId: id,
    ip: getClientIp(request),
    detail: { status: report.status },
  });

  return NextResponse.json({ ok: true, report });
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await readAdminSession();
  if (!session) return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });

  const { id } = await context.params;
  const db = await getDb();
  await deleteUserReport(db, id);
  await logAudit(db, {
    eventType: 'user_report_deleted',
    actor: 'admin',
    targetId: id,
    ip: getClientIp(request),
  });

  return NextResponse.json({ ok: true });
}
