import { NextResponse } from 'next/server';
import { readAdminSession } from '@/lib/server/http';

export async function GET() {
  const session = await readAdminSession();
  return NextResponse.json({
    ok: true,
    authenticated: Boolean(session),
  });
}
