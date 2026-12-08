import { describe, expect, it } from 'vitest';
import {
  generateAccessKeyCode,
  hashPassword,
  maskAccessKey,
  normalizeAccessKey,
  signToken,
  verifyPassword,
  verifyToken,
} from '@/lib/server/crypto';

describe('Security: Crypto, Key Generation & Signed Sessions', () => {
  it('generates well-formed access keys without ambiguous characters and masks safely', () => {
    const code = generateAccessKeyCode('AC');
    expect(code).toMatch(/^AC-[2-9A-HJ-NP-Z]{4}-[2-9A-HJ-NP-Z]{4}$/);
    expect(normalizeAccessKey(`  ${code.toLowerCase()}  `)).toBe(code);
    expect(maskAccessKey(code)).toBe(`${code.slice(0, 7)}-••••`);
  });

  it('signs and verifies HMAC-SHA256 session tokens and rejects tampering or expiry', async () => {
    const secret = 'test-secret-key-32-chars-minimum-value';
    const now = Math.floor(Date.now() / 1000);
    const token = await signToken({ role: 'student', keyId: 'k1', exp: now + 60 }, secret);

    const verified = await verifyToken<{ role: string; keyId: string; exp: number }>(token, secret);
    expect(verified?.keyId).toBe('k1');

    // Wrong secret must fail
    expect(await verifyToken(token, 'wrong-secret')).toBeNull();

    // Tampered payload must fail
    const [payload, sig] = token.split('.');
    const tampered = `${payload}A.${sig}`;
    expect(await verifyToken(tampered, secret)).toBeNull();

    // Expired token must fail
    const expiredToken = await signToken({ role: 'student', exp: now - 10 }, secret);
    expect(await verifyToken(expiredToken, secret)).toBeNull();
  });

  it('hashes and verifies PBKDF2-SHA256 passwords reliably', async () => {
    const { hash, salt, iterations } = await hashPassword('MySecurePass123!');
    expect(await verifyPassword('MySecurePass123!', hash, salt, iterations)).toBe(true);
    expect(await verifyPassword('WrongPass123!', hash, salt, iterations)).toBe(false);
  });
});
