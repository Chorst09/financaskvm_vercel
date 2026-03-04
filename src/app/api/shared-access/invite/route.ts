import { NextRequest, NextResponse } from 'next/server';
import { randomBytes } from 'crypto';
import { executeD1, queryD1One } from '@/lib/d1-client';
import { getSessionUser } from '@/lib/api-session';

export async function POST(request: NextRequest) {
  try {
    const user = await getSessionUser();

    if (!user?.id) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    }

    const body = await request.json();
    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
    const role = typeof body?.role === 'string' ? body.role : '';

    if (!email || !role) {
      return NextResponse.json(
        { error: 'Email e nível de permissão são obrigatórios' },
        { status: 400 }
      );
    }

    if (!['viewer', 'editor', 'admin'].includes(role)) {
      return NextResponse.json(
        { error: 'Nível de permissão inválido' },
        { status: 400 }
      );
    }

    if (email === (user.email || '').toLowerCase()) {
      return NextResponse.json(
        { error: 'Você não pode convidar a si mesmo' },
        { status: 400 }
      );
    }

    const existingAccess = await queryD1One(
      `SELECT id
       FROM shared_accesses
       WHERE ownerId = ?
         AND LOWER(inviteEmail) = LOWER(?)
         AND status IN ('pending', 'active')
       LIMIT 1`,
      [user.id, email]
    );

    if (existingAccess) {
      return NextResponse.json(
        { error: 'Já existe um convite pendente ou acesso ativo para este email' },
        { status: 400 }
      );
    }

    const activeAccessesCountRow = await queryD1One(
      `SELECT COUNT(*) as count
       FROM shared_accesses
       WHERE ownerId = ? AND status = 'active'`,
      [user.id]
    );

    const activeAccessesCount = Number(activeAccessesCountRow?.count || 0);

    if (activeAccessesCount >= 5) {
      return NextResponse.json(
        { error: 'Você atingiu o limite máximo de 5 compartilhamentos' },
        { status: 400 }
      );
    }

    const inviteToken = randomBytes(32).toString('hex');
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    const inserted = await executeD1(
      `INSERT INTO shared_accesses (
         id, ownerId, granteeId, role, status, inviteEmail, inviteToken,
         expiresAt, acceptedAt, revokedAt, createdAt, updatedAt
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        user.id,
        null,
        role,
        'pending',
        email,
        inviteToken,
        expiresAt.toISOString(),
        null,
        null,
        now,
        now,
      ]
    );

    if (!inserted.success) {
      throw new Error(inserted.error || 'Erro ao criar convite');
    }

    try {
      const { sendSharedAccessInvite } = await import('@/lib/email');
      await sendSharedAccessInvite(
        email,
        user.name || 'Um usuário',
        user.email || '',
        role,
        inviteToken
      );
    } catch (emailError) {
      console.error('Erro ao enviar email de convite:', emailError);
    }

    return NextResponse.json({
      success: true,
      inviteId: id,
      inviteToken,
      expiresAt: expiresAt.toISOString(),
    });
  } catch (error) {
    console.error('Erro ao criar convite (D1):', error);
    return NextResponse.json(
      { error: 'Erro ao criar convite' },
      { status: 500 }
    );
  }
}
