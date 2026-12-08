import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getDb } from '@/lib/server/db';
import { getClientIp, readAdminSession } from '@/lib/server/http';
import {
  deleteAccessKey,
  listKeyActivations,
  logAudit,
  updateAccessKeyStatus,
} from '@/lib/server/service';

const PatchSchema = z.object({
  status: z.enum(['active', 'revoked']),
});

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await readAdminSession();
  if (!session) return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });

  const { id } = await context.params;
  const db = await getDb();
  const activations = await listKeyActivations(db, id);
  return NextResponse.json({ ok: true, activations });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await readAdminSession();
  if (!session) return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });

  const { id } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'ข้อมูลไม่ถูกต้อง' }, { status: 400 });
  }

  const parsed = PatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: 'สถานะไม่ถูกต้อง' }, { status: 400 });
  }

  const db = await getDb();
  await updateAccessKeyStatus(db, id, parsed.data.status);
  await logAudit(db, {
    eventType: parsed.data.status === 'revoked' ? 'key_revoked' : 'key_reactivated',
    actor: 'admin',
    targetId: id,
    ip: getClientIp(request),
  });

  return NextResponse.json({ ok: true });
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await readAdminSession();
  if (!session) return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });

  const { id } = await context.params;
  const db = await getDb();
  await deleteAccessKey(db, id);
  await logAudit(db, {
    eventType: 'key_deleted',
    actor: 'admin',
    targetId: id,
    ip: getClientIp(request),
  });

  return NextResponse.json({ ok: true });
}
