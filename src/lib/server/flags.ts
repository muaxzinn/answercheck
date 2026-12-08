import {
  DEFAULT_FEATURE_FLAGS,
  type AccessKeyMode,
  type AccessKeyTier,
  type FeatureFlagKey,
  type FeatureFlags,
} from '@/types/domain';
import { getCloudflareEnv, type SqlAdapter } from './db';

const FLAG_KEYS = Object.keys(DEFAULT_FEATURE_FLAGS) as FeatureFlagKey[];
const ADMIN_OVERRIDES_KEY = 'flagship_overrides';

export interface FlagEvaluationContext {
  targetingKey?: string;
  tier?: AccessKeyTier;
  mode?: AccessKeyMode;
}

export interface FlagEvaluationDetail {
  key: FeatureFlagKey;
  value: boolean;
  source: 'admin_override' | 'cloudflare_flagship' | 'default';
}

export async function getAdminFlagOverrides(
  db: SqlAdapter
): Promise<Partial<Record<FeatureFlagKey, boolean>>> {
  const row = await db.first<{ value_json: string }>(
    'SELECT value_json FROM site_settings WHERE key = ?',
    [ADMIN_OVERRIDES_KEY]
  );
  if (!row) return {};
  try {
    const parsed = JSON.parse(row.value_json);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export async function setAdminFlagOverrides(
  db: SqlAdapter,
  overrides: Partial<Record<FeatureFlagKey, boolean>>
): Promise<Partial<Record<FeatureFlagKey, boolean>>> {
  const sanitized: Partial<Record<FeatureFlagKey, boolean>> = {};
  for (const key of FLAG_KEYS) {
    if (typeof overrides[key] === 'boolean') {
      sanitized[key] = overrides[key];
    }
  }
  const now = new Date().toISOString();
  await db.run(
    `INSERT INTO site_settings (key, value_json, updated_at)
     VALUES (?, ?, ?)
     ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = excluded.updated_at`,
    [ADMIN_OVERRIDES_KEY, JSON.stringify(sanitized), now]
  );
  return sanitized;
}

/**
 * Evaluates all Feature Flags server-side using:
 * 1. Admin Override in D1 (instant kill-switch from Admin Console)
 * 2. Cloudflare Flagship Worker Binding (`env.FLAGSHIP`) with targeting context
 * 3. Safe compiled default (`DEFAULT_FEATURE_FLAGS`)
 *
 * Note: Never exposes Flagship tokens to the client browser.
 */
export async function evaluateFeatureFlags(
  db: SqlAdapter,
  context: FlagEvaluationContext = {}
): Promise<{ flags: FeatureFlags; details: FlagEvaluationDetail[]; flagshipConnected: boolean }> {
  const env = await getCloudflareEnv();
  const overrides = await getAdminFlagOverrides(db);
  const flagship = env.FLAGSHIP;
  const flagshipConnected = Boolean(flagship && typeof flagship.getBooleanValue === 'function');

  const evalCtx: Record<string, string> = {};
  if (context.targetingKey) evalCtx.targetingKey = context.targetingKey;
  if (context.tier) evalCtx.tier = context.tier;
  if (context.mode) evalCtx.mode = context.mode;

  const flags: FeatureFlags = { ...DEFAULT_FEATURE_FLAGS };
  const details: FlagEvaluationDetail[] = [];

  for (const key of FLAG_KEYS) {
    if (typeof overrides[key] === 'boolean') {
      flags[key] = overrides[key] as boolean;
      details.push({ key, value: flags[key], source: 'admin_override' });
      continue;
    }

    if (flagshipConnected && flagship) {
      try {
        const val = await flagship.getBooleanValue(key, DEFAULT_FEATURE_FLAGS[key], evalCtx);
        flags[key] = Boolean(val);
        details.push({ key, value: flags[key], source: 'cloudflare_flagship' });
        continue;
      } catch {
        // Fall back safely to default on evaluation failure
      }
    }

    flags[key] = DEFAULT_FEATURE_FLAGS[key];
    details.push({ key, value: flags[key], source: 'default' });
  }

  return { flags, details, flagshipConnected };
}
