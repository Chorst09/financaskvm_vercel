import { NextRequest, NextResponse } from 'next/server';
import { executeD1, queryD1One } from '@/lib/d1-client';
import { getSessionUser } from '@/lib/api-session';

export async function POST(request: NextRequest) {
  try {
    const user = await getSessionUser();

    if (!user?.id) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    }

    const body = await request.json();
    const token = typeof body?.token === 'string' ? body.token.trim() : '';

    if (!token) {
      return NextResponse.json(
        { error: 'Token é obrigatório' },
        { status: 400 }
      );
    }

    const invite = await queryD1One(
      `SELECT
         sa.id,
         sa.ownerId,
         sa.granteeId,
         sa.role,
         sa.status,
         sa.inviteEmail,
         sa.inviteToken,
         sa.expiresAt,
         sa.acceptedAt,
         o.id as owner_id,
         o.name as owner_name,
         o.email as owner_email
       FROM shared_accesses sa
       LEFT JOIN users o ON o.id = sa.ownerId
       WHERE sa.inviteToken = ?
       LIMIT 1`,
      [token]
    );

    if (!invite) {
      return NextResponse.json(
        { error: 'Convite não encontrado' },
        { status: 404 }
      );
    }

    if (invite.status === 'active') {
      return NextResponse.json(
        { error: 'Este convite já foi aceito' },
        { status: 400 }
      );
    }

    if (invite.status === 'revoked') {
      return NextResponse.json(
        { error: 'Este convite foi revogado' },
        { status: 400 }
      );
    }

    if (invite.expiresAt && new Date() > new Date(invite.expiresAt)) {
      await executeD1(
        `UPDATE shared_accesses
         SET status = 'revoked', updatedAt = ?
         WHERE id = ?`,
        [new Date().toISOString(), invite.id]
      );

      return NextResponse.json(
        { error: 'Este convite expirou' },
        { status: 400 }
      );
    }

    if (
      invite.inviteEmail &&
      (user.email || '').toLowerCase() !== String(invite.inviteEmail).toLowerCase()
    ) {
      return NextResponse.json(
        { error: 'Este convite foi enviado para outro email' },
        { status: 403 }
      );
    }

    const acceptedAt = new Date().toISOString();
    const updated = await executeD1(
      `UPDATE shared_accesses
       SET granteeId = ?, status = 'active', acceptedAt = ?, updatedAt = ?
       WHERE id = ?`,
      [user.id, acceptedAt, acceptedAt, invite.id]
    );

    if (!updated.success) {
      throw new Error(updated.error || 'Erro ao aceitar convite');
    }

    try {
      const { sendSharedAccessAccepted } = await import('@/lib/email');
      if (invite.owner_email) {
        await sendSharedAccessAccepted(
          invite.owner_email,
          invite.owner_name || 'Proprietário',
          user.name || 'Um usuário',
          user.email || '',
          invite.role as 'viewer' | 'editor' | 'admin'
        );
      }
    } catch (emailError) {
      console.error('Erro ao enviar email de aceitação:', emailError);
    }

    return NextResponse.json({
      success: true,
      access: {
        id: invite.id,
        owner: invite.owner_id
          ? {
              id: invite.owner_id,
              name: invite.owner_name,
              email: invite.owner_email,
            }
          : null,
        role: invite.role,
        acceptedAt,
      },
    });
  } catch (error) {
    console.error('Erro ao aceitar convite (D1):', error);
    return NextResponse.json(
      { error: 'Erro ao aceitar convite' },
      { status: 500 }
    );
  }
}
