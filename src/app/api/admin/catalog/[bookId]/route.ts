import { NextResponse } from 'next/server';
import { z } from 'zod';
import { deleteCatalogBook, updateCatalogBook } from '@/lib/server/catalog';
import { getDb } from '@/lib/server/db';
import { getClientIp, readAdminSession } from '@/lib/server/http';
import { logAudit } from '@/lib/server/service';

const ChapterSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(1).max(120),
  numQuestions: z.number().int().min(1).max(100),
  choices: z.array(z.string().min(1).max(12)).min(2).max(5),
  answerKey: z.record(z.string(), z.string()).optional(),
  sourceUrl: z.string().max(500).optional(),
  sourceType: z.enum(["official_pdf", "official_portal", "official_blueprint", "official_online_test", "community_book", ""]).optional(),
  sourceLabel: z.string().max(180).optional(),
});

const BookSchema = z.object({
  title: z.string().min(1).max(140),
  subjectCategory: z.string().min(1).max(60).default('ทั่วไป'),
  publisher: z.string().max(100).optional(),
  edition: z.string().max(60).optional(),
  description: z.string().max(400).optional(),
  coverAccent: z.enum(['indigo', 'emerald', 'sky', 'rose', 'amber']).default('indigo'),
  sourceUrl: z.string().max(500).optional(),
  sourceType: z.enum(["official_pdf", "official_portal", "official_blueprint", "official_online_test", "community_book"]).default("official_portal"),
  sourceLabel: z.string().max(180).optional(),
  published: z.boolean().default(true),
  requiredTier: z.enum(['free', 'standard', 'pro', 'beta', 'admin']).default('free'),
  chapters: z.array(ChapterSchema).min(1),
});

export async function PUT(
  request: Request,
  context: { params: Promise<{ bookId: string }> }
) {
  const session = await readAdminSession();
  if (!session) return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });

  const { bookId } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'ข้อมูลไม่ถูกต้อง' }, { status: 400 });
  }

  const parsed = BookSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message || 'ข้อมูลหนังสือไม่ถูกต้อง' },
      { status: 400 }
    );
  }

  const db = await getDb();
  const book = await updateCatalogBook(db, bookId, {
    ...parsed.data,
    chapters: parsed.data.chapters.map((ch) => ({
      ...ch,
      answerKey: ch.answerKey
        ? Object.fromEntries(Object.entries(ch.answerKey).map(([k, v]) => [Number(k), v]))
        : {},
    })),
  });

  if (!book) {
    return NextResponse.json({ ok: false, error: 'ไม่พบหนังสือนี้ในระบบ' }, { status: 404 });
  }

  await logAudit(db, {
    eventType: 'catalog_book_updated',
    actor: 'admin',
    targetId: book.id,
    ip: getClientIp(request),
    detail: { title: book.title, version: book.version, chapters: book.chapters.length },
  });

  return NextResponse.json({ ok: true, book });
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ bookId: string }> }
) {
  const session = await readAdminSession();
  if (!session) return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });

  const { bookId } = await context.params;
  const db = await getDb();
  await deleteCatalogBook(db, bookId);
  await logAudit(db, {
    eventType: 'catalog_book_deleted',
    actor: 'admin',
    targetId: bookId,
    ip: getClientIp(request),
  });

  return NextResponse.json({ ok: true });
}
