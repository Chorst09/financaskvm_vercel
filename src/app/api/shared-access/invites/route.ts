import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Não autenticado' },
        { status: 401 }
      );
    }

    // Convites enviados por mim
    const sentInvites = await prisma.sharedAccess.findMany({
      where: {
        ownerId: session.user.id,
        status: { in: ['pending', 'active'] }
      },
      include: {
        grantee: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    // Convites recebidos por mim
    const receivedInvites = await prisma.sharedAccess.findMany({
      where: {
        OR: [
          { inviteEmail: session.user.email?.toLowerCase() },
          { granteeId: session.user.id }
        ],
        status: { in: ['pending', 'active'] }
      },
      include: {
        owner: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    return NextResponse.json({
      sent: sentInvites.map(invite => ({
        id: invite.id,
        inviteEmail: invite.inviteEmail,
        grantee: invite.grantee,
        role: invite.role,
        status: invite.status,
        createdAt: invite.createdAt,
        acceptedAt: invite.acceptedAt,
        expiresAt: invite.expiresAt
      })),
      received: receivedInvites.map(invite => ({
        id: invite.id,
        owner: invite.owner,
        role: invite.role,
        status: invite.status,
        createdAt: invite.createdAt,
        acceptedAt: invite.acceptedAt,
        inviteToken: invite.inviteToken
      }))
    });

  } catch (error) {
    console.error('Erro ao buscar convites:', error);
    return NextResponse.json(
      { error: 'Erro ao buscar convites' },
      { status: 500 }
    );
  }
}
