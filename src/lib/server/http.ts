import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import type { SessionPayload } from '@/types/domain';
import { signToken, verifyToken } from './crypto';
import { getSessionSecret } from './db';

export const STUDENT_COOKIE = 'ac_student_session';
export const ADMIN_COOKIE = 'ac_admin_session';

const IS_PROD = process.env.NODE_ENV === 'production';

export function getClientIp(request: Request): string {
  return (
    request.headers.get('cf-connecting-ip') ||
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    '127.0.0.1'
  );
}

export async function setStudentSessionCookie(
  res: NextResponse,
  payload: Omit<SessionPayload, 'role' | 'iat' | 'exp'>
): Promise<void> {
  const secret = await getSessionSecret();
  const nowSec = Math.floor(Date.now() / 1000);
  const token = await signToken<SessionPayload>(
    {
      role: 'student',
      ...payload,
      iat: nowSec,
      exp: nowSec + 60 * 60 * 24 * 30, // 30 days sliding cookie (still re-checked against D1)
    },
    secret
  );
  res.cookies.set(STUDENT_COOKIE, token, {
    httpOnly: true,
    secure: IS_PROD,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function setAdminSessionCookie(res: NextResponse): Promise<void> {
  const secret = await getSessionSecret();
  const nowSec = Math.floor(Date.now() / 1000);
  const token = await signToken<SessionPayload>(
    {
      role: 'admin',
      iat: nowSec,
      exp: nowSec + 60 * 60 * 12, // 12 hours
    },
    secret
  );
  res.cookies.set(ADMIN_COOKIE, token, {
    httpOnly: true,
    secure: IS_PROD,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 12,
  });
}

export function clearCookie(res: NextResponse, name: string): void {
  res.cookies.set(name, '', {
    httpOnly: true,
    secure: IS_PROD,
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });
}

export async function readStudentSession(): Promise<SessionPayload | null> {
  const store = await cookies();
  const token = store.get(STUDENT_COOKIE)?.value;
  if (!token) return null;
  const secret = await getSessionSecret();
  const payload = await verifyToken<SessionPayload>(token, secret);
  if (!payload || payload.role !== 'student' || !payload.keyId || !payload.deviceIdHash) {
    return null;
  }
  return payload;
}

export async function readAdminSession(): Promise<SessionPayload | null> {
  const store = await cookies();
  const token = store.get(ADMIN_COOKIE)?.value;
  if (!token) return null;
  const secret = await getSessionSecret();
  const payload = await verifyToken<SessionPayload>(token, secret);
  if (!payload || payload.role !== 'admin') return null;
  return payload;
}
