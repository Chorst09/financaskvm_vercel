import { NextRequest, NextResponse } from 'next/server';
import { queryD1All } from '@/lib/d1-client';
import { getSessionUser } from '@/lib/api-session';

export async function GET(request: NextRequest) {
  try {
    const user = await getSessionUser();

    if (!user?.id) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    }

    const sentInvites = await queryD1All(
      `SELECT
         sa.id,
         sa.inviteEmail,
         sa.role,
         sa.status,
         sa.createdAt,
         sa.acceptedAt,
         sa.expiresAt,
         sa.inviteToken,
         g.id as grantee_id,
         g.name as grantee_name,
         g.email as grantee_email,
         g.image as grantee_image
       FROM shared_accesses sa
       LEFT JOIN users g ON g.id = sa.granteeId
       WHERE sa.ownerId = ?
         AND sa.status IN ('pending', 'active')
       ORDER BY datetime(sa.createdAt) DESC`,
      [user.id]
    );

    const receivedInvites = await queryD1All(
      `SELECT
         sa.id,
         sa.inviteEmail,
         sa.role,
         sa.status,
         sa.createdAt,
         sa.acceptedAt,
         sa.expiresAt,
         sa.inviteToken,
         o.id as owner_id,
         o.name as owner_name,
         o.email as owner_email,
         o.image as owner_image
       FROM shared_accesses sa
       LEFT JOIN users o ON o.id = sa.ownerId
       WHERE (
         LOWER(sa.inviteEmail) = LOWER(?)
         OR sa.granteeId = ?
       )
       AND sa.status IN ('pending', 'active')
       ORDER BY datetime(sa.createdAt) DESC`,
      [user.email || '', user.id]
    );

    return NextResponse.json({
      sent: sentInvites.map((invite: any) => ({
        id: invite.id,
        inviteEmail: invite.inviteEmail,
        grantee: invite.grantee_id
          ? {
              id: invite.grantee_id,
              name: invite.grantee_name,
              email: invite.grantee_email,
              image: invite.grantee_image,
            }
          : null,
        role: invite.role,
        status: invite.status,
        createdAt: invite.createdAt,
        acceptedAt: invite.acceptedAt,
        expiresAt: invite.expiresAt,
      })),
      received: receivedInvites.map((invite: any) => ({
        id: invite.id,
        owner: invite.owner_id
          ? {
              id: invite.owner_id,
              name: invite.owner_name,
              email: invite.owner_email,
              image: invite.owner_image,
            }
          : null,
        role: invite.role,
        status: invite.status,
        createdAt: invite.createdAt,
        acceptedAt: invite.acceptedAt,
        inviteToken: invite.inviteToken,
      })),
    });
  } catch (error) {
    console.error('Erro ao buscar convites (D1):', error);
    return NextResponse.json(
      { error: 'Erro ao buscar convites' },
      { status: 500 }
    );
  }
}
