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

    // Buscar convite
    const invite = await prisma.sharedAccess.findUnique({
      where: { inviteToken: token },
      include: {
        owner: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true
          }
        }
      }
    });

    if (!invite) {
      return NextResponse.json(
        { error: 'Convite não encontrado' },
        { status: 404 }
      );
    }

    // Verificar se já foi aceito
    if (invite.status === 'active') {
      return NextResponse.json(
        { error: 'Este convite já foi aceito' },
        { status: 400 }
      );
    }

    // Verificar se foi revogado
    if (invite.status === 'revoked') {
      return NextResponse.json(
        { error: 'Este convite foi revogado' },
        { status: 400 }
      );
    }

    // Verificar se expirou
    if (invite.expiresAt && new Date() > invite.expiresAt) {
      return NextResponse.json(
        { error: 'Este convite expirou' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      id: invite.id,
      owner: invite.owner,
      role: invite.role,
      status: invite.status,
      expiresAt: invite.expiresAt
    });

  } catch (error) {
    console.error('Erro ao buscar detalhes do convite:', error);
    return NextResponse.json(
      { error: 'Erro ao buscar detalhes do convite' },
      { status: 500 }
    );
  }
}
