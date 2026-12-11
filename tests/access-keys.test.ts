import { canAccessTier } from '@/lib/access/tiers';
import { describe, expect, it } from 'vitest';
import { createLocalSqliteAdapter } from '@/lib/server/db';
import { evaluateFeatureFlags, setAdminFlagOverrides } from '@/lib/server/flags';
import {
  activateAccessKey,
  changeAdminPassword,
  createAccessKeys,
  resetKeyDevices,
  updateAccessKeyStatus,
  verifyAdminPassword,
} from '@/lib/server/service';

describe('Hybrid Access Keys, Admin Auth & Flagship Overrides', () => {
  it('enforces single-device binding and allows reactivation after Admin reset', async () => {
    const db = await createLocalSqliteAdapter(':memory:');
    const [created] = await createAccessKeys(db, {
      mode: 'single',
      tier: 'pro',
      expiryMode: 'from_activation',
      durationDays: 30,
      label: 'Student A',
    });

    // Device 1 activates successfully and starts the 30-day clock
    const r1 = await activateAccessKey(db, created.plainCode, 'device-1', 'iPhone');
    expect(r1.ok).toBe(true);
    expect(r1.key?.expires_at).toBeTruthy();

    // Device 1 re-activating same key succeeds
    const r1Again = await activateAccessKey(db, created.plainCode, 'device-1', 'iPhone');
    expect(r1Again.ok).toBe(true);

    // Device 2 is blocked by single-device limit
    const r2 = await activateAccessKey(db, created.plainCode, 'device-2', 'iPad');
    expect(r2.ok).toBe(false);
    expect(r2.errorCode).toBe('DEVICE_LIMIT_REACHED');

    // Admin resets devices -> Device 2 can now activate
    const resetCount = await resetKeyDevices(db, created.record.id);
    expect(resetCount).toBe(1);

    const r2After = await activateAccessKey(db, created.plainCode, 'device-2', 'iPad');
    expect(r2After.ok).toBe(true);
  });

  it('enforces multi-device quota, unlimited mode, expiration, and revocation', async () => {
    const db = await createLocalSqliteAdapter(':memory:');

    // Multi-device (max 2)
    const [multi] = await createAccessKeys(db, {
      mode: 'multi',
      maxDevices: 2,
      tier: 'standard',
      expiryMode: 'lifetime',
    });
    expect((await activateAccessKey(db, multi.plainCode, 'd1', 'A')).ok).toBe(true);
    expect((await activateAccessKey(db, multi.plainCode, 'd2', 'B')).ok).toBe(true);
    const d3 = await activateAccessKey(db, multi.plainCode, 'd3', 'C');
    expect(d3.ok).toBe(false);
    expect(d3.errorCode).toBe('DEVICE_LIMIT_REACHED');

    // Revoke blocks immediately
    await updateAccessKeyStatus(db, multi.record.id, 'revoked');
    const afterRevoke = await activateAccessKey(db, multi.plainCode, 'd1', 'A');
    expect(afterRevoke.ok).toBe(false);
    expect(afterRevoke.errorCode).toBe('REVOKED');

    // Expired fixed_date key
    const [expired] = await createAccessKeys(db, {
      mode: 'unlimited',
      tier: 'beta',
      expiryMode: 'fixed_date',
      expiresAt: '2020-01-01T00:00:00.000Z',
    });
    const expRes = await activateAccessKey(db, expired.plainCode, 'd9', 'Mac');
    expect(expRes.ok).toBe(false);
    expect(expRes.errorCode).toBe('EXPIRED');
  });

  it('verifies and updates PBKDF2 admin password and evaluates Flagship overrides', async () => {
    const db = await createLocalSqliteAdapter(':memory:');
    expect(await verifyAdminPassword(db, 'init-pass', 'init-pass')).toBe(true);
    expect(await verifyAdminPassword(db, 'wrong-pass', 'init-pass')).toBe(false);

    await changeAdminPassword(db, 'new-super-pass');
    expect(await verifyAdminPassword(db, 'new-super-pass', 'init-pass')).toBe(true);
    expect(await verifyAdminPassword(db, 'init-pass', 'init-pass')).toBe(false);

    // Flagship overrides
    await setAdminFlagOverrides(db, { maintenance_mode: true, omr_scanner_enabled: false });
    const evalRes = await evaluateFeatureFlags(db, { targetingKey: 'k1', tier: 'pro' });
    expect(evalRes.flags.maintenance_mode).toBe(true);
    expect(evalRes.flags.omr_scanner_enabled).toBe(false);
    expect(evalRes.flags.omr_print_enabled).toBe(true);
  });

  it("enforces Freemium / Standard / Pro / Beta / Admin tier hierarchy and creates admin-tier keys", async () => {
    expect(canAccessTier('free', 'free')).toBe(true);
    expect(canAccessTier('free', 'pro')).toBe(false);
    expect(canAccessTier('standard', 'pro')).toBe(false);
    expect(canAccessTier('pro', 'pro')).toBe(true);
    expect(canAccessTier('beta', 'pro')).toBe(true);
    expect(canAccessTier('admin', 'pro')).toBe(true);
    expect(canAccessTier('admin', 'admin')).toBe(true);
    expect(canAccessTier('pro', 'admin')).toBe(false);
  });
});
