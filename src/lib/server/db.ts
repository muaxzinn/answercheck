// Unified SQL adapter: Cloudflare D1 in Workers runtime, Node.js built-in `node:sqlite` locally.
import { mkdirSync } from 'node:fs';
import path from 'node:path';

export interface SqlAdapter {
  first<T = Record<string, unknown>>(sql: string, params?: unknown[]): Promise<T | null>;
  all<T = Record<string, unknown>>(sql: string, params?: unknown[]): Promise<T[]>;
  run(sql: string, params?: unknown[]): Promise<{ changes: number }>;
}

interface D1Like {
  prepare(query: string): {
    bind(...values: unknown[]): {
      first<T = Record<string, unknown>>(): Promise<T | null>;
      all<T = Record<string, unknown>>(): Promise<{ results: T[] }>;
      run(): Promise<{ meta?: { changes?: number } }>;
    };
  };
}

export interface CloudflareEnvLike {
  DB?: D1Like;
  FLAGSHIP?: {
    getBooleanValue(key: string, defaultValue: boolean, context?: Record<string, unknown>): Promise<boolean>;
    getBooleanDetails?(
      key: string,
      defaultValue: boolean,
      context?: Record<string, unknown>
    ): Promise<{ value: boolean; reason?: string; errorCode?: string }>;
  };
  SESSION_SECRET?: string;
  ADMIN_BOOTSTRAP_PASSWORD?: string;
  FLAGSHIP_ENABLED?: string;
}

const INIT_SQL = `
CREATE TABLE IF NOT EXISTS access_keys (
  id TEXT PRIMARY KEY,
  code_hash TEXT NOT NULL UNIQUE,
  code_preview TEXT NOT NULL,
  label TEXT NOT NULL DEFAULT '',
  mode TEXT NOT NULL CHECK (mode IN ('single', 'multi', 'unlimited')),
  max_devices INTEGER NOT NULL DEFAULT 1,
  tier TEXT NOT NULL DEFAULT 'standard' CHECK (tier IN ('standard', 'pro', 'beta', 'admin')),
  expiry_mode TEXT NOT NULL CHECK (expiry_mode IN ('lifetime', 'fixed_date', 'from_activation')),
  duration_days INTEGER,
  expires_at TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'revoked')),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS key_activations (
  id TEXT PRIMARY KEY,
  key_id TEXT NOT NULL REFERENCES access_keys(id) ON DELETE CASCADE,
  device_id_hash TEXT NOT NULL,
  device_label TEXT NOT NULL DEFAULT '',
  activated_at TEXT NOT NULL,
  last_seen_at TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'reset')),
  UNIQUE(key_id, device_id_hash)
);

CREATE TABLE IF NOT EXISTS site_settings (
  key TEXT PRIMARY KEY,
  value_json TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS admin_credentials (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  password_hash TEXT NOT NULL,
  salt TEXT NOT NULL,
  iterations INTEGER NOT NULL DEFAULT 100000,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id TEXT PRIMARY KEY,
  event_type TEXT NOT NULL,
  actor TEXT NOT NULL,
  target_id TEXT,
  ip_hash TEXT,
  detail_json TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_activations_key ON key_activations(key_id, status);
CREATE INDEX IF NOT EXISTS idx_audit_created ON audit_logs(created_at DESC);

CREATE TABLE IF NOT EXISTS catalog_books (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  subject_category TEXT NOT NULL DEFAULT 'ทั่วไป',
  publisher TEXT NOT NULL DEFAULT '',
  edition TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  cover_accent TEXT NOT NULL DEFAULT 'indigo' CHECK (cover_accent IN ('indigo', 'emerald', 'sky', 'rose', 'amber')),
  source_url TEXT NOT NULL DEFAULT '',
  source_type TEXT NOT NULL DEFAULT 'official_portal',
  source_label TEXT NOT NULL DEFAULT '',
  version INTEGER NOT NULL DEFAULT 1,
  published INTEGER NOT NULL DEFAULT 1,
  required_tier TEXT NOT NULL DEFAULT 'free',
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
  source_url TEXT NOT NULL DEFAULT '',
  source_type TEXT NOT NULL DEFAULT '',
  source_label TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_catalog_books_pub ON catalog_books(published, updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_catalog_chapters_book ON catalog_chapters(book_id, sort_order ASC);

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
`;

function wrapD1(d1: D1Like): SqlAdapter {
  return {
    async first<T>(sql: string, params: unknown[] = []): Promise<T | null> {
      const row = await d1.prepare(sql).bind(...params).first<T>();
      return row ?? null;
    },
    async all<T>(sql: string, params: unknown[] = []): Promise<T[]> {
      const res = await d1.prepare(sql).bind(...params).all<T>();
      return res.results ?? [];
    },
    async run(sql: string, params: unknown[] = []): Promise<{ changes: number }> {
      const res = await d1.prepare(sql).bind(...params).run();
      return { changes: res.meta?.changes ?? 0 };
    },
  };
}

let cachedLocalAdapter: SqlAdapter | null = null;

export async function createLocalSqliteAdapter(dbPath?: string): Promise<SqlAdapter> {
  const { DatabaseSync } = await import('node:sqlite');
  const resolvedPath = dbPath ?? path.join(process.cwd(), '.local', 'answercheck.db');
  if (resolvedPath !== ':memory:') {
    mkdirSync(path.dirname(resolvedPath), { recursive: true });
  }
  const db = new DatabaseSync(resolvedPath);
  db.exec('PRAGMA foreign_keys = ON;');
  db.exec(INIT_SQL);

  return {
    async first<T>(sql: string, params: unknown[] = []): Promise<T | null> {
      const stmt = db.prepare(sql);
      const row = stmt.get(...(params as (string | number | null | Uint8Array)[])) as T | undefined;
      return row ?? null;
    },
    async all<T>(sql: string, params: unknown[] = []): Promise<T[]> {
      const stmt = db.prepare(sql);
      return stmt.all(...(params as (string | number | null | Uint8Array)[])) as T[];
    },
    async run(sql: string, params: unknown[] = []): Promise<{ changes: number }> {
      const stmt = db.prepare(sql);
      const res = stmt.run(...(params as (string | number | null | Uint8Array)[]));
      return { changes: Number(res.changes ?? 0) };
    },
  };
}

export async function getCloudflareEnv(): Promise<CloudflareEnvLike> {
  try {
    const mod = await import('@opennextjs/cloudflare');
    if (typeof mod.getCloudflareContext === 'function') {
      const ctx = await mod.getCloudflareContext({ async: true });
      if (ctx && ctx.env) {
        return ctx.env as unknown as CloudflareEnvLike;
      }
    }
  } catch {
    // Running in local Next.js dev or Vitest without Workers runtime
  }
  return {
    SESSION_SECRET: process.env.SESSION_SECRET,
    ADMIN_BOOTSTRAP_PASSWORD: process.env.ADMIN_BOOTSTRAP_PASSWORD,
    FLAGSHIP_ENABLED: process.env.FLAGSHIP_ENABLED,
  };
}

export async function getDb(): Promise<SqlAdapter> {
  const env = await getCloudflareEnv();
  if (env.DB) {
    return wrapD1(env.DB);
  }
  if (!cachedLocalAdapter) {
    cachedLocalAdapter = await createLocalSqliteAdapter();
  }
  return cachedLocalAdapter;
}

export async function getSessionSecret(): Promise<string> {
  const env = await getCloudflareEnv();
  return (
    env.SESSION_SECRET ||
    process.env.SESSION_SECRET ||
    'answercheck-dev-secret-change-in-production-32bytes-min'
  );
}

export async function getBootstrapAdminPassword(): Promise<string> {
  const env = await getCloudflareEnv();
  return env.ADMIN_BOOTSTRAP_PASSWORD || process.env.ADMIN_BOOTSTRAP_PASSWORD || 'admin1234';
}
