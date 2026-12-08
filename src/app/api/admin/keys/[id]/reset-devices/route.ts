import { NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { getClientIp, readAdminSession } from '@/lib/server/http';
import { logAudit, resetKeyDevices } from '@/lib/server/service';

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await readAdminSession();
  if (!session) return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });

  const { id } = await context.params;
  const db = await getDb();
  const resetCount = await resetKeyDevices(db, id);
  await logAudit(db, {
    eventType: 'key_devices_reset',
    actor: 'admin',
    targetId: id,
    ip: getClientIp(request),
    detail: { resetCount },
  });

  return NextResponse.json({ ok: true, resetCount });
}
