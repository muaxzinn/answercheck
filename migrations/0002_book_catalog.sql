-- Central Book Catalog (Shared Workbook Templates managed by Admin)

CREATE TABLE IF NOT EXISTS catalog_books (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  subject_category TEXT NOT NULL DEFAULT 'ทั่วไป',
  publisher TEXT NOT NULL DEFAULT '',
  edition TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  cover_accent TEXT NOT NULL DEFAULT 'indigo' CHECK (cover_accent IN ('indigo', 'emerald', 'sky', 'rose', 'amber')),
  version INTEGER NOT NULL DEFAULT 1,
  published INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS catalog_chapters (
  id TEXT PRIMARY KEY,
  book_id TEXT NOT NULL REFERENCES catalog_books(id) ON DELETE CASCADE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  title TEXT NOT NULL,
  num_questions INTEGER NOT NULL CHECK (num_questions >= 1 AND num_questions <= 100),
  choices_json TEXT NOT NULL,
  answer_key_json TEXT NOT NULL DEFAULT '{}',
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_catalog_books_pub ON catalog_books(published, updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_catalog_chapters_book ON catalog_chapters(book_id, sort_order ASC);
