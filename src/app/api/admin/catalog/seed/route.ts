import { NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { getClientIp, readAdminSession } from '@/lib/server/http';
import { logAudit } from '@/lib/server/service';
import { seedStarterCatalogBooks } from '@/lib/server/starter-books';

export async function POST(request: Request) {
  const session = await readAdminSession();
  if (!session) return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });

  const db = await getDb();
  const res = await seedStarterCatalogBooks(db);

  await logAudit(db, {
    eventType: 'catalog_starter_seeded',
    actor: 'admin',
    ip: getClientIp(request),
    detail: res,
  });

  return NextResponse.json({ ok: true, ...res });
}
