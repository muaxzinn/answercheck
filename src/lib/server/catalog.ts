import type {
  AccentThemeKey,
  CatalogBook,
  CatalogChapter,
  CatalogRequiredTier,
  OfficialSourceType,
} from '@/types/domain';
import { randomId } from './crypto';
import type { SqlAdapter } from './db';

interface BookRow {
  id: string;
  title: string;
  subject_category: string;
  publisher: string;
  edition: string;
  description: string;
  cover_accent: AccentThemeKey;
  source_url: string;
  source_type: OfficialSourceType;
  source_label: string;
  version: number;
  published: number;
  required_tier?: CatalogRequiredTier;
  created_at: string;
  updated_at: string;
}

interface ChapterRow {
  id: string;
  book_id: string;
  sort_order: number;
  title: string;
  num_questions: number;
  choices_json: string;
  answer_key_json: string;
  source_url: string;
  source_type: string;
  source_label: string;
  updated_at: string;
}

export interface UpsertCatalogChapterInput {
  id?: string;
  title: string;
  numQuestions: number;
  choices: string[];
  answerKey?: Record<number, string>;
  sourceUrl?: string;
  sourceType?: OfficialSourceType | '';
  sourceLabel?: string;
}

export interface UpsertCatalogBookInput {
  title: string;
  subjectCategory: string;
  publisher?: string;
  edition?: string;
  description?: string;
  coverAccent?: AccentThemeKey;
  sourceUrl?: string;
  sourceType?: OfficialSourceType;
  sourceLabel?: string;
  published?: boolean;
  requiredTier?: CatalogRequiredTier;
  chapters: UpsertCatalogChapterInput[];
}

function sanitizeSafeUrl(raw?: string): string {
  const s = (raw || '').trim();
  if (!s) return '';
  try {
    const u = new URL(s);
    if (u.protocol === 'https:' || u.protocol === 'http:') return u.toString();
  } catch {
    // ignore invalid url
  }
  return '';
}

function parseChapterRow(row: ChapterRow): CatalogChapter {
  let choices: string[] = ['ก', 'ข', 'ค', 'ง'];
  let answerKey: Record<number, string> = {};
  try {
    const parsedChoices = JSON.parse(row.choices_json);
    if (Array.isArray(parsedChoices) && parsedChoices.length >= 2) {
      choices = parsedChoices.map(String);
    }
  } catch {
    // fallback default choices
  }
  try {
    const parsedKey = JSON.parse(row.answer_key_json);
    if (parsedKey && typeof parsedKey === 'object') {
      for (const [k, v] of Object.entries(parsedKey)) {
        const num = Number(k);
        if (Number.isInteger(num) && num >= 1 && typeof v === 'string' && v.trim()) {
          answerKey[num] = v.trim();
        }
      }
    }
  } catch {
    // fallback empty key
  }
  return {
    id: row.id,
    bookId: row.book_id,
    sortOrder: Number(row.sort_order),
    title: row.title,
    numQuestions: Number(row.num_questions),
    choices,
    answerKey,
    sourceUrl: row.source_url || '',
    sourceType: (row.source_type || undefined) as OfficialSourceType | undefined,
    sourceLabel: row.source_label || '',
    updatedAt: row.updated_at,
  };
}

export async function listCatalogBooks(
  db: SqlAdapter,
  options: { publishedOnly?: boolean } = {}
): Promise<CatalogBook[]> {
  const books = options.publishedOnly
    ? await db.all<BookRow>(
        'SELECT * FROM catalog_books WHERE published = 1 ORDER BY updated_at DESC'
      )
    : await db.all<BookRow>('SELECT * FROM catalog_books ORDER BY updated_at DESC');

  if (!books.length) return [];

  const chapters = await db.all<ChapterRow>(
    'SELECT * FROM catalog_chapters ORDER BY sort_order ASC, title ASC'
  );

  const byBook = new Map<string, CatalogChapter[]>();
  for (const row of chapters) {
    const list = byBook.get(row.book_id) ?? [];
    list.push(parseChapterRow(row));
    byBook.set(row.book_id, list);
  }

  return books.map((b) => ({
    id: b.id,
    title: b.title,
    subjectCategory: b.subject_category,
    publisher: b.publisher,
    edition: b.edition,
    description: b.description,
    coverAccent: b.cover_accent,
    sourceUrl: b.source_url || '',
    sourceType: (b.source_type || 'official_portal') as OfficialSourceType,
    sourceLabel: b.source_label || '',
    version: Number(b.version),
    published: Number(b.published) === 1,
    requiredTier: (b.required_tier || 'free') as CatalogRequiredTier,
    createdAt: b.created_at,
    updatedAt: b.updated_at,
    chapters: byBook.get(b.id) ?? [],
  }));
}

export async function getCatalogBookById(
  db: SqlAdapter,
  bookId: string
): Promise<CatalogBook | null> {
  const b = await db.first<BookRow>('SELECT * FROM catalog_books WHERE id = ?', [bookId]);
  if (!b) return null;
  const chRows = await db.all<ChapterRow>(
    'SELECT * FROM catalog_chapters WHERE book_id = ? ORDER BY sort_order ASC',
    [bookId]
  );
  return {
    id: b.id,
    title: b.title,
    subjectCategory: b.subject_category,
    publisher: b.publisher,
    edition: b.edition,
    description: b.description,
    coverAccent: b.cover_accent,
    sourceUrl: b.source_url || '',
    sourceType: (b.source_type || 'official_portal') as OfficialSourceType,
    sourceLabel: b.source_label || '',
    version: Number(b.version),
    published: Number(b.published) === 1,
    requiredTier: (b.required_tier || 'free') as CatalogRequiredTier,
    createdAt: b.created_at,
    updatedAt: b.updated_at,
    chapters: chRows.map(parseChapterRow),
  };
}

function sanitizeAnswerKey(
  raw: Record<number, string> | undefined,
  choices: string[],
  numQuestions: number
): Record<number, string> {
  const out: Record<number, string> = {};
  if (!raw) return out;
  for (const [k, v] of Object.entries(raw)) {
    const num = Number(k);
    if (Number.isInteger(num) && num >= 1 && num <= numQuestions && choices.includes(String(v))) {
      out[num] = String(v);
    }
  }
  return out;
}

export async function createCatalogBook(
  db: SqlAdapter,
  input: UpsertCatalogBookInput
): Promise<CatalogBook> {
  const id = randomId('book');
  const now = new Date().toISOString();

  await db.run(
    `INSERT INTO catalog_books
      (id, title, subject_category, publisher, edition, description, cover_accent, source_url, source_type, source_label, version, published, required_tier, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?)`,
    [
      id,
      input.title.trim(),
      input.subjectCategory.trim() || 'ทั่วไป',
      (input.publisher || '').trim(),
      (input.edition || '').trim(),
      (input.description || '').trim(),
      input.coverAccent || 'indigo',
      sanitizeSafeUrl(input.sourceUrl),
      input.sourceType || 'official_portal',
      (input.sourceLabel || '').trim(),
      input.published === false ? 0 : 1,
      input.requiredTier || 'free',
      now,
      now,
    ]
  );

  for (let i = 0; i < input.chapters.length; i++) {
    const ch = input.chapters[i];
    const choices = (ch.choices.length >= 2 ? ch.choices : ['ก', 'ข', 'ค', 'ง']).slice(0, 5);
    const numQuestions = Math.max(1, Math.min(100, Math.round(ch.numQuestions)));
    const cleanKey = sanitizeAnswerKey(ch.answerKey, choices, numQuestions);
    await db.run(
      `INSERT INTO catalog_chapters
        (id, book_id, sort_order, title, num_questions, choices_json, answer_key_json, source_url, source_type, source_label, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        ch.id || randomId('cch'),
        id,
        i,
        ch.title.trim(),
        numQuestions,
        JSON.stringify(choices),
        JSON.stringify(cleanKey),
        sanitizeSafeUrl(ch.sourceUrl),
        ch.sourceType || '',
        (ch.sourceLabel || '').trim(),
        now,
      ]
    );
  }

  return (await getCatalogBookById(db, id)) as CatalogBook;
}

export async function updateCatalogBook(
  db: SqlAdapter,
  bookId: string,
  input: UpsertCatalogBookInput
): Promise<CatalogBook | null> {
  const existing = await getCatalogBookById(db, bookId);
  if (!existing) return null;

  const now = new Date().toISOString();
  const nextVersion = existing.version + 1;

  await db.run(
    `UPDATE catalog_books
     SET title = ?, subject_category = ?, publisher = ?, edition = ?, description = ?,
         cover_accent = ?, source_url = ?, source_type = ?, source_label = ?,
         published = ?, version = ?, updated_at = ?
     WHERE id = ?`,
    [
      input.title.trim(),
      input.subjectCategory.trim() || 'ทั่วไป',
      (input.publisher || '').trim(),
      (input.edition || '').trim(),
      (input.description || '').trim(),
      input.coverAccent || existing.coverAccent,
      sanitizeSafeUrl(input.sourceUrl ?? existing.sourceUrl),
      input.sourceType || existing.sourceType || 'official_portal',
      (input.sourceLabel ?? existing.sourceLabel ?? '').trim(),
      input.published === false ? 0 : 1,
      nextVersion,
      now,
      bookId,
    ]
  );

  // Preserve chapter IDs so student linked chapters stay matched during sync!
  const keepIds = new Set<string>();
  for (let i = 0; i < input.chapters.length; i++) {
    const ch = input.chapters[i];
    const chId = ch.id && ch.id.trim() ? ch.id.trim() : randomId('cch');
    keepIds.add(chId);
    const choices = (ch.choices.length >= 2 ? ch.choices : ['ก', 'ข', 'ค', 'ง']).slice(0, 5);
    const numQuestions = Math.max(1, Math.min(100, Math.round(ch.numQuestions)));
    const cleanKey = sanitizeAnswerKey(ch.answerKey, choices, numQuestions);

    await db.run(
      `INSERT INTO catalog_chapters
        (id, book_id, sort_order, title, num_questions, choices_json, answer_key_json, source_url, source_type, source_label, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         sort_order = excluded.sort_order,
         title = excluded.title,
         num_questions = excluded.num_questions,
         choices_json = excluded.choices_json,
         answer_key_json = excluded.answer_key_json,
         source_url = excluded.source_url,
         source_type = excluded.source_type,
         source_label = excluded.source_label,
         updated_at = excluded.updated_at`,
      [
        chId,
        bookId,
        i,
        ch.title.trim(),
        numQuestions,
        JSON.stringify(choices),
        JSON.stringify(cleanKey),
        sanitizeSafeUrl(ch.sourceUrl),
        ch.sourceType || '',
        (ch.sourceLabel || '').trim(),
        now,
      ]
    );
  }

  // Delete chapters removed by Admin
  const existingChapterRows = await db.all<{ id: string }>(
    'SELECT id FROM catalog_chapters WHERE book_id = ?',
    [bookId]
  );
  for (const row of existingChapterRows) {
    if (!keepIds.has(row.id)) {
      await db.run('DELETE FROM catalog_chapters WHERE id = ?', [row.id]);
    }
  }

  return getCatalogBookById(db, bookId);
}

export async function deleteCatalogBook(db: SqlAdapter, bookId: string): Promise<void> {
  await db.run('DELETE FROM catalog_books WHERE id = ?', [bookId]);
}
