-- User Reports & Official Answer Key Errata Queue (Student -> Admin)

CREATE TABLE IF NOT EXISTS user_reports (
  id TEXT PRIMARY KEY,
  kind TEXT NOT NULL CHECK (kind IN ('key_errata', 'feedback', 'bug', 'book_request')),
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'resolved', 'dismissed')),
  subject_title TEXT NOT NULL DEFAULT '',
  chapter_title TEXT NOT NULL DEFAULT '',
  catalog_book_id TEXT,
  catalog_chapter_id TEXT,
  question_num INTEGER,
  current_answer TEXT NOT NULL DEFAULT '',
  suggested_answer TEXT NOT NULL DEFAULT '',
  message TEXT NOT NULL,
  contact_info TEXT NOT NULL DEFAULT '',
  reporter_key_label TEXT NOT NULL DEFAULT '',
  admin_note TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_user_reports_status ON user_reports(status, created_at DESC);
