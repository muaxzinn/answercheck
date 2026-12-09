import {
  parseUniversalOmrTemplates,
  UNIVERSAL_OMR_SETTINGS_KEY,
  type UniversalOmrTemplate,
} from '@/lib/omr/universal-presets';
import {
  DEFAULT_SITE_SETTINGS,
  type AccessKeyExpiryMode,
  type AccessKeyMode,
  type AccessKeyRecord,
  type AccessKeyTier,
  type AuditLogRecord,
  type KeyActivationRecord,
  type SiteSettings,
} from '@/types/domain';
import {
  generateAccessKeyCode,
  hashPassword,
  maskAccessKey,
  normalizeAccessKey,
  randomId,
  sha256Hex,
  verifyPassword,
} from './crypto';
import type { SqlAdapter } from './db';

const SITE_SETTINGS_KEY = 'site_branding';

// Simple in-memory sliding window rate limiter (per isolate)
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

export function checkRateLimit(bucketKey: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const current = rateBuckets.get(bucketKey);
  if (!current || now > current.resetAt) {
    rateBuckets.set(bucketKey, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (current.count >= limit) {
    return false;
  }
  current.count += 1;
  return true;
}

export async function logAudit(
  db: SqlAdapter,
  input: {
    eventType: string;
    actor: string;
    targetId?: string | null;
    ip?: string | null;
    detail?: Record<string, unknown>;
  }
): Promise<void> {
  const ipHash = input.ip ? (await sha256Hex(input.ip)).slice(0, 16) : null;
  await db.run(
    `INSERT INTO audit_logs (id, event_type, actor, target_id, ip_hash, detail_json, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      randomId('aud'),
      input.eventType,
      input.actor,
      input.targetId ?? null,
      ipHash,
      input.detail ? JSON.stringify(input.detail) : null,
      new Date().toISOString(),
    ]
  );
}

export async function listAuditLogs(
  db: SqlAdapter,
  eventType?: string,
  limit = 60
): Promise<AuditLogRecord[]> {
  if (eventType && eventType !== 'all') {
    return db.all<AuditLogRecord>(
      'SELECT * FROM audit_logs WHERE event_type = ? ORDER BY created_at DESC LIMIT ?',
      [eventType, limit]
    );
  }
  return db.all<AuditLogRecord>('SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT ?', [
    limit,
  ]);
}

// ============================================================================
// Site & Branding Settings
// ============================================================================

export async function getSiteSettings(db: SqlAdapter): Promise<SiteSettings> {
  const row = await db.first<{ value_json: string }>(
    'SELECT value_json FROM site_settings WHERE key = ?',
    [SITE_SETTINGS_KEY]
  );
  if (!row) return { ...DEFAULT_SITE_SETTINGS };
  try {
    const parsed = JSON.parse(row.value_json);
    return { ...DEFAULT_SITE_SETTINGS, ...parsed };
  } catch {
    return { ...DEFAULT_SITE_SETTINGS };
  }
}

export async function updateSiteSettings(
  db: SqlAdapter,
  patch: Partial<SiteSettings>
): Promise<SiteSettings> {
  const current = await getSiteSettings(db);
  const merged: SiteSettings = { ...current, ...patch };
  const now = new Date().toISOString();
  await db.run(
    `INSERT INTO site_settings (key, value_json, updated_at)
     VALUES (?, ?, ?)
     ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = excluded.updated_at`,
    [SITE_SETTINGS_KEY, JSON.stringify(merged), now]
  );
  return merged;
}

// ============================================================================
// Admin Credentials (PBKDF2-SHA256)
// ============================================================================

export async function ensureAdminCredentials(
  db: SqlAdapter,
  bootstrapPassword: string
): Promise<void> {
  const existing = await db.first<{ id: number }>(
    'SELECT id FROM admin_credentials WHERE id = 1'
  );
  if (existing) return;
  const { hash, salt, iterations } = await hashPassword(bootstrapPassword);
  await db.run(
    `INSERT OR IGNORE INTO admin_credentials (id, password_hash, salt, iterations, updated_at)
     VALUES (1, ?, ?, ?, ?)`,
    [hash, salt, iterations, new Date().toISOString()]
  );
}

export async function verifyAdminPassword(
  db: SqlAdapter,
  password: string,
  bootstrapPassword: string
): Promise<boolean> {
  await ensureAdminCredentials(db, bootstrapPassword);
  const cred = await db.first<{
    password_hash: string;
    salt: string;
    iterations: number;
  }>('SELECT password_hash, salt, iterations FROM admin_credentials WHERE id = 1');
  if (!cred) return false;
  return verifyPassword(password, cred.password_hash, cred.salt, cred.iterations);
}

export async function changeAdminPassword(
  db: SqlAdapter,
  newPassword: string
): Promise<void> {
  const { hash, salt, iterations } = await hashPassword(newPassword);
  await db.run(
    `INSERT INTO admin_credentials (id, password_hash, salt, iterations, updated_at)
     VALUES (1, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET
       password_hash = excluded.password_hash,
       salt = excluded.salt,
       iterations = excluded.iterations,
       updated_at = excluded.updated_at`,
    [hash, salt, iterations, new Date().toISOString()]
  );
}

// ============================================================================
// Hybrid Access Keys (Single / Multi / Unlimited + Lifetime / Fixed / Duration)
// ============================================================================

export interface CreateAccessKeyInput {
  prefix?: string;
  label?: string;
  mode: AccessKeyMode;
  maxDevices?: number;
  tier: AccessKeyTier;
  expiryMode: AccessKeyExpiryMode;
  durationDays?: number | null;
  expiresAt?: string | null;
  count?: number;
}

export interface CreatedKeyResult {
  record: AccessKeyRecord;
  plainCode: string;
}

export async function createAccessKeys(
  db: SqlAdapter,
  input: CreateAccessKeyInput
): Promise<CreatedKeyResult[]> {
  const count = Math.min(Math.max(1, input.count ?? 1), 50);
  const maxDevices =
    input.mode === 'single'
      ? 1
      : input.mode === 'unlimited'
        ? 0
        : Math.max(2, Math.min(100, input.maxDevices ?? 2));

  const now = new Date().toISOString();
  const created: CreatedKeyResult[] = [];

  for (let i = 0; i < count; i++) {
    const plainCode = generateAccessKeyCode(input.prefix || 'AC');
    const normalized = normalizeAccessKey(plainCode);
    const codeHash = await sha256Hex(normalized);
    const codePreview = maskAccessKey(normalized);
    const id = randomId('key');

    let durationDays: number | null = null;
    let expiresAt: string | null = null;

    if (input.expiryMode === 'from_activation') {
      durationDays = Math.max(1, input.durationDays ?? 30);
    } else if (input.expiryMode === 'fixed_date') {
      if (input.expiresAt) {
        expiresAt = new Date(input.expiresAt).toISOString();
      } else {
        const d = new Date(Date.now() + Math.max(1, input.durationDays ?? 30) * 86_400_000);
        expiresAt = d.toISOString();
      }
    }

    const label =
      count > 1 && input.label
        ? `${input.label} #${i + 1}`
        : input.label || '';

    await db.run(
      `INSERT INTO access_keys
        (id, code_hash, code_preview, label, mode, max_devices, tier, expiry_mode, duration_days, expires_at, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', ?, ?)`,
      [
        id,
        codeHash,
        codePreview,
        label,
        input.mode,
        maxDevices,
        input.tier,
        input.expiryMode,
        durationDays,
        expiresAt,
        now,
        now,
      ]
    );

    const record = await db.first<AccessKeyRecord>('SELECT * FROM access_keys WHERE id = ?', [id]);
    if (record) {
      created.push({ record: { ...record, active_devices: 0 }, plainCode });
    }
  }

  return created;
}

export async function listAccessKeys(db: SqlAdapter): Promise<AccessKeyRecord[]> {
  return db.all<AccessKeyRecord>(
    `SELECT k.*,
            (SELECT COUNT(*) FROM key_activations a WHERE a.key_id = k.id AND a.status = 'active') AS active_devices
     FROM access_keys k
     ORDER BY k.created_at DESC`
  );
}

export async function listKeyActivations(
  db: SqlAdapter,
  keyId: string
): Promise<KeyActivationRecord[]> {
  return db.all<KeyActivationRecord>(
    'SELECT * FROM key_activations WHERE key_id = ? ORDER BY last_seen_at DESC',
    [keyId]
  );
}

export async function resetKeyDevices(db: SqlAdapter, keyId: string): Promise<number> {
  const res = await db.run(
    `UPDATE key_activations SET status = 'reset' WHERE key_id = ? AND status = 'active'`,
    [keyId]
  );
  return res.changes;
}

export async function updateAccessKeyStatus(
  db: SqlAdapter,
  keyId: string,
  status: 'active' | 'revoked'
): Promise<void> {
  await db.run('UPDATE access_keys SET status = ?, updated_at = ? WHERE id = ?', [
    status,
    new Date().toISOString(),
    keyId,
  ]);
}

export async function deleteAccessKey(db: SqlAdapter, keyId: string): Promise<void> {
  await db.run('DELETE FROM access_keys WHERE id = ?', [keyId]);
}

export interface ActivationResult {
  ok: boolean;
  error?: string;
  errorCode?: 'INVALID_KEY' | 'REVOKED' | 'EXPIRED' | 'DEVICE_LIMIT_REACHED';
  key?: AccessKeyRecord;
  deviceIdHash?: string;
}

export async function activateAccessKey(
  db: SqlAdapter,
  rawCode: string,
  deviceId: string,
  deviceLabel: string
): Promise<ActivationResult> {
  const normalized = normalizeAccessKey(rawCode);
  if (!normalized || normalized.length < 4) {
    return { ok: false, errorCode: 'INVALID_KEY', error: 'รหัสการเข้าใช้งานไม่ถูกต้อง' };
  }

  const codeHash = await sha256Hex(normalized);
  const key = await db.first<AccessKeyRecord>('SELECT * FROM access_keys WHERE code_hash = ?', [
    codeHash,
  ]);
  if (!key) {
    return { ok: false, errorCode: 'INVALID_KEY', error: 'ไม่พบรหัสการเข้าใช้งานนี้ในระบบ' };
  }

  if (key.status !== 'active') {
    return { ok: false, errorCode: 'REVOKED', error: 'รหัสนี้ถูกระงับการใช้งานโดยผู้ดูแลระบบแล้ว' };
  }

  const now = new Date();
  const nowIso = now.toISOString();

  // Check expiration
  if (key.expires_at && new Date(key.expires_at).getTime() < now.getTime()) {
    return { ok: false, errorCode: 'EXPIRED', error: 'รหัสการเข้าใช้งานนี้หมดอายุแล้ว' };
  }

  const deviceIdHash = await sha256Hex(deviceId.trim());

  // Check if this exact device is already active on this key
  const existingActivation = await db.first<KeyActivationRecord>(
    'SELECT * FROM key_activations WHERE key_id = ? AND device_id_hash = ?',
    [key.id, deviceIdHash]
  );

  if (existingActivation && existingActivation.status === 'active') {
    await db.run(
      'UPDATE key_activations SET last_seen_at = ?, device_label = ? WHERE id = ?',
      [nowIso, deviceLabel.slice(0, 80), existingActivation.id]
    );
    return { ok: true, key, deviceIdHash };
  }

  // Enforce device quota for single / multi modes
  if (key.mode !== 'unlimited') {
    const countRow = await db.first<{ cnt: number }>(
      `SELECT COUNT(*) AS cnt FROM key_activations WHERE key_id = ? AND status = 'active'`,
      [key.id]
    );
    const activeCount = Number(countRow?.cnt ?? 0);
    const limit = key.mode === 'single' ? 1 : Math.max(1, key.max_devices);
    if (activeCount >= limit) {
      return {
        ok: false,
        errorCode: 'DEVICE_LIMIT_REACHED',
        error:
          key.mode === 'single'
            ? 'รหัสนี้ถูกผูกกับอุปกรณ์อื่นแล้ว (1 คีย์ต่อ 1 เครื่อง) กรุณาติดต่อผู้ดูแลระบบหากต้องการรีเซ็ตเครื่อง'
            : `รหัสนี้ใช้งานครบจำนวนเครื่องที่กำหนดแล้ว (${limit} เครื่อง)`,
      };
    }
  }

  // If expiry_mode = from_activation and expires_at is not set yet, start the clock now!
  let updatedKey = key;
  if (key.expiry_mode === 'from_activation' && !key.expires_at && key.duration_days) {
    const computedExpiry = new Date(now.getTime() + key.duration_days * 86_400_000).toISOString();
    await db.run(
      'UPDATE access_keys SET expires_at = ?, updated_at = ? WHERE id = ? AND expires_at IS NULL',
      [computedExpiry, nowIso, key.id]
    );
    updatedKey = { ...key, expires_at: computedExpiry };
  }

  if (existingActivation) {
    // Re-activating a previously reset device
    await db.run(
      `UPDATE key_activations SET status = 'active', activated_at = ?, last_seen_at = ?, device_label = ? WHERE id = ?`,
      [nowIso, nowIso, deviceLabel.slice(0, 80), existingActivation.id]
    );
  } else {
    await db.run(
      `INSERT INTO key_activations (id, key_id, device_id_hash, device_label, activated_at, last_seen_at, status)
       VALUES (?, ?, ?, ?, ?, ?, 'active')`,
      [randomId('act'), key.id, deviceIdHash, deviceLabel.slice(0, 80), nowIso, nowIso]
    );
  }

  return { ok: true, key: updatedKey, deviceIdHash };
}

export async function verifyActiveSessionKey(
  db: SqlAdapter,
  keyId: string,
  deviceIdHash: string
): Promise<{ valid: boolean; key?: AccessKeyRecord; reason?: string }> {
  const key = await db.first<AccessKeyRecord>('SELECT * FROM access_keys WHERE id = ?', [keyId]);
  if (!key) return { valid: false, reason: 'not_found' };
  if (key.status !== 'active') return { valid: false, reason: 'revoked' };
  if (key.expires_at && new Date(key.expires_at).getTime() < Date.now()) {
    return { valid: false, reason: 'expired' };
  }

  const act = await db.first<KeyActivationRecord>(
    `SELECT * FROM key_activations WHERE key_id = ? AND device_id_hash = ? AND status = 'active'`,
    [keyId, deviceIdHash]
  );
  if (!act) return { valid: false, reason: 'device_reset' };

  await db.run('UPDATE key_activations SET last_seen_at = ? WHERE id = ?', [
    new Date().toISOString(),
    act.id,
  ]);
  return { valid: true, key };
}

export async function getUniversalOmrTemplates(db: SqlAdapter): Promise<UniversalOmrTemplate[]> {
  const row = await db.first<{ value_json: string }>(
    'SELECT value_json FROM site_settings WHERE key = ?',
    [UNIVERSAL_OMR_SETTINGS_KEY]
  );
  return parseUniversalOmrTemplates(row?.value_json);
}

export async function saveUniversalOmrTemplates(
  db: SqlAdapter,
  templates: UniversalOmrTemplate[]
): Promise<void> {
  await db.run(
    `INSERT INTO site_settings (key, value_json, updated_at) VALUES (?, ?, ?)
     ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = excluded.updated_at`,
    [UNIVERSAL_OMR_SETTINGS_KEY, JSON.stringify(templates), new Date().toISOString()]
  );
}
