import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createCatalogBook, listCatalogBooks } from '@/lib/server/catalog';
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
  title: z.string().min(1, 'กรุณาระบุชื่อหนังสือ').max(140),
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
  chapters: z.array(ChapterSchema).min(1, 'ต้องมีอย่างน้อย 1 บท/ชุดข้อสอบ'),
});

export async function GET() {
  const session = await readAdminSession();
  if (!session) return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });

  const db = await getDb();
  const books = await listCatalogBooks(db, { publishedOnly: false });
  return NextResponse.json({ ok: true, books });
}

export async function POST(request: Request) {
  const session = await readAdminSession();
  if (!session) return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });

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
  const book = await createCatalogBook(db, {
    ...parsed.data,
    chapters: parsed.data.chapters.map((ch) => ({
      ...ch,
      answerKey: ch.answerKey
        ? Object.fromEntries(Object.entries(ch.answerKey).map(([k, v]) => [Number(k), v]))
        : {},
    })),
  });

  await logAudit(db, {
    eventType: 'catalog_book_created',
    actor: 'admin',
    targetId: book.id,
    ip: getClientIp(request),
    detail: { title: book.title, chapters: book.chapters.length },
  });

  return NextResponse.json({ ok: true, book });
}
