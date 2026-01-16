import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { getUserFamilyId } from '@/lib/family-helper';

// GET - Listar convites (enviados e recebidos)
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Não autenticado' },
        { status: 401 }
      );
    }

    const familyId = await getUserFamilyId(session.user.id);

    // Convites enviados pela minha família
    const sentInvitations = familyId ? await prisma.familyInvitation.findMany({
      where: {
        familyId,
        status: { in: ['pending', 'accepted'] }
      },
      include: {
        family: true,
        inviter: {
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
    }) : [];

    // Convites recebidos por mim
    const receivedInvitations = await prisma.familyInvitation.findMany({
      where: {
        email: session.user.email?.toLowerCase(),
        status: 'pending'
      },
      include: {
        family: {
          include: {
            members: {
              include: {
                user: {
                  select: {
                    id: true,
                    name: true,
                    email: true,
                    image: true
                  }
                }
              }
            }
          }
        },
        inviter: {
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
      sent: sentInvitations.map(inv => ({
        id: inv.id,
        email: inv.email,
        role: inv.role,
        status: inv.status,
        expiresAt: inv.expiresAt,
        acceptedAt: inv.acceptedAt,
        createdAt: inv.createdAt,
        family: inv.family,
        inviter: inv.inviter
      })),
      received: receivedInvitations.map(inv => ({
        id: inv.id,
        token: inv.token,
        role: inv.role,
        status: inv.status,
        expiresAt: inv.expiresAt,
        createdAt: inv.createdAt,
        family: {
          id: inv.family.id,
          name: inv.family.name,
          description: inv.family.description,
          membersCount: inv.family.members.length
        },
        inviter: inv.inviter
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
