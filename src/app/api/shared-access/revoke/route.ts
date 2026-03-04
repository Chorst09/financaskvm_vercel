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
    const accessId = typeof body?.accessId === 'string' ? body.accessId.trim() : '';

    if (!accessId) {
      return NextResponse.json(
        { error: 'ID do acesso é obrigatório' },
        { status: 400 }
      );
    }

    const access = await queryD1One(
      `SELECT
         sa.id,
         sa.ownerId,
         sa.granteeId,
         sa.role,
         sa.status,
         g.email as grantee_email,
         g.name as grantee_name
       FROM shared_accesses sa
       LEFT JOIN users g ON g.id = sa.granteeId
       WHERE sa.id = ?
       LIMIT 1`,
      [accessId]
    );

    if (!access) {
      return NextResponse.json(
        { error: 'Acesso não encontrado' },
        { status: 404 }
      );
    }

    if (access.ownerId !== user.id) {
      return NextResponse.json(
        { error: 'Apenas o proprietário pode revogar acessos' },
        { status: 403 }
      );
    }

    const revokedAt = new Date().toISOString();
    const revoked = await executeD1(
      `UPDATE shared_accesses
       SET status = 'revoked', revokedAt = ?, updatedAt = ?
       WHERE id = ?`,
      [revokedAt, revokedAt, accessId]
    );

    if (!revoked.success) {
      throw new Error(revoked.error || 'Erro ao revogar acesso');
    }

    try {
      const { sendSharedAccessRevoked } = await import('@/lib/email');
      if (access.grantee_email) {
        await sendSharedAccessRevoked(
          access.grantee_email,
          access.grantee_name || 'Usuário',
          user.name || 'Proprietário'
        );
      }
    } catch (emailError) {
      console.error('Erro ao enviar email de revogação:', emailError);
    }

    return NextResponse.json({
      success: true,
      message: 'Acesso revogado com sucesso',
    });
  } catch (error) {
    console.error('Erro ao revogar acesso (D1):', error);
    return NextResponse.json(
      { error: 'Erro ao revogar acesso' },
      { status: 500 }
    );
  }
}
