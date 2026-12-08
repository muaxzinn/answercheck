import { NextResponse } from 'next/server';
import { listCatalogBooks } from '@/lib/server/catalog';
import { getDb } from '@/lib/server/db';
import { readStudentSession } from '@/lib/server/http';
import { verifyActiveSessionKey } from '@/lib/server/service';

export async function GET() {
  const session = await readStudentSession();
  if (!session || !session.keyId || !session.deviceIdHash) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }
  const db = await getDb();
  const valid = await verifyActiveSessionKey(db, session.keyId, session.deviceIdHash);
  if (!valid.valid) {
    return NextResponse.json({ ok: false, error: 'Session expired' }, { status: 401 });
  }

  const books = await listCatalogBooks(db, { publishedOnly: true });
  return NextResponse.json({ ok: true, books });
}
