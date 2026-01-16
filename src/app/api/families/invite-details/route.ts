import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const token = searchParams.get('token');

    if (!token) {
      return NextResponse.json(
        { error: 'Token é obrigatório' },
        { status: 400 }
      );
    }

    const invitation = await prisma.familyInvitation.findUnique({
      where: { token },
      include: {
        family: {
          include: {
            members: true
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
      }
    });

    if (!invitation) {
      return NextResponse.json(
        { error: 'Convite não encontrado' },
        { status: 404 }
      );
    }

    if (invitation.status === 'revoked') {
      return NextResponse.json(
        { error: 'Este convite foi revogado' },
        { status: 400 }
      );
    }

    if (invitation.status === 'accepted') {
      return NextResponse.json(
        { error: 'Este convite já foi aceito' },
        { status: 400 }
      );
    }

    if (new Date() > invitation.expiresAt) {
      return NextResponse.json(
        { error: 'Este convite expirou' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      id: invitation.id,
      email: invitation.email,
      role: invitation.role,
      status: invitation.status,
      expiresAt: invitation.expiresAt,
      family: {
        id: invitation.family.id,
        name: invitation.family.name,
        description: invitation.family.description,
        membersCount: invitation.family.members.length
      },
      inviter: invitation.inviter
    });

  } catch (error) {
    console.error('Erro ao buscar detalhes do convite:', error);
    return NextResponse.json(
      { error: 'Erro ao buscar detalhes do convite' },
      { status: 500 }
    );
  }
}
