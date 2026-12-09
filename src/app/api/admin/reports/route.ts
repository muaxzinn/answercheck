import { NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { readAdminSession } from '@/lib/server/http';
import { listUserReports } from '@/lib/server/reports';

export async function GET() {
  const session = await readAdminSession();
  if (!session) return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });

  const db = await getDb();
  const reports = await listUserReports(db);
  const openCount = reports.filter((r) => r.status === 'open').length;
  return NextResponse.json({ ok: true, reports, openCount });
}
