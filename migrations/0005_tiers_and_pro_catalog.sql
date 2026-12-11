-- Migration 0005: Expand Access Key tiers to include 'admin' and add required_tier to catalog_books
PRAGMA foreign_keys = OFF;

CREATE TABLE IF NOT EXISTS access_keys_v2 (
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

INSERT INTO access_keys_v2 (
  id, code_hash, code_preview, label, mode, max_devices, tier,
  expiry_mode, duration_days, expires_at, status, created_at, updated_at
)
SELECT
  id, code_hash, code_preview, label, mode, max_devices, tier,
  expiry_mode, duration_days, expires_at, status, created_at, updated_at
FROM access_keys;

DROP TABLE access_keys;
ALTER TABLE access_keys_v2 RENAME TO access_keys;
CREATE INDEX IF NOT EXISTS idx_access_keys_status ON access_keys(status);

ALTER TABLE catalog_books ADD COLUMN required_tier TEXT NOT NULL DEFAULT 'free';
UPDATE catalog_books SET required_tier = 'pro' WHERE title = 'TGAT 2 เล่มสีขาว';

PRAGMA foreign_keys = ON;
