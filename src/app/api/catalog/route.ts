import { NextResponse } from 'next/server';
import { canAccessTier, type UserEffectiveTier } from '@/lib/access/tiers';
import { listCatalogBooks } from '@/lib/server/catalog';
import { getDb } from '@/lib/server/db';
import { readStudentSession } from '@/lib/server/http';
import { verifyActiveSessionKey } from '@/lib/server/service';

export async function GET() {
  const db = await getDb();
  let userTier: UserEffectiveTier = 'free';

  const session = await readStudentSession();
  if (session?.keyId && session?.deviceIdHash) {
    const valid = await verifyActiveSessionKey(db, session.keyId, session.deviceIdHash);
    if (valid.valid && valid.key) {
      userTier = valid.key.tier;
    }
  }

  const allBooks = await listCatalogBooks(db, { publishedOnly: true });
  const books = allBooks.map((book) => {
    const reqTier = book.requiredTier || 'free';
    const unlocked = canAccessTier(userTier, reqTier);
    if (unlocked) {
      return { ...book, requiredTier: reqTier, locked: false };
    }
    // Strip answer keys on the server for locked Pro/Beta/Admin books!
    return {
      ...book,
      requiredTier: reqTier,
      locked: true,
      chapters: book.chapters.map((ch) => ({ ...ch, answerKey: {} })),
    };
  });

  return NextResponse.json({ ok: true, userTier, books });
}
