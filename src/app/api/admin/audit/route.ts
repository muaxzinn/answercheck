import { NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { readAdminSession } from '@/lib/server/http';
import { listAuditLogs } from '@/lib/server/service';

export async function GET(request: Request) {
  const session = await readAdminSession();
  if (!session) return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const eventType = searchParams.get('eventType') || 'all';
  const db = await getDb();
  const logs = await listAuditLogs(db, eventType, 80);
  return NextResponse.json({ ok: true, logs });
}
