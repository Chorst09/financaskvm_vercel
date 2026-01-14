import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Não autenticado' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { token } = body;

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
            email: true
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
      await prisma.sharedAccess.update({
        where: { id: invite.id },
        data: { status: 'revoked' }
      });

      return NextResponse.json(
        { error: 'Este convite expirou' },
        { status: 400 }
      );
    }

    // Verificar se o email do usuário logado corresponde ao convite
    if (invite.inviteEmail && session.user.email?.toLowerCase() !== invite.inviteEmail.toLowerCase()) {
      return NextResponse.json(
        { error: 'Este convite foi enviado para outro email' },
        { status: 403 }
      );
    }

    // Aceitar convite
    const updatedAccess = await prisma.sharedAccess.update({
      where: { id: invite.id },
      data: {
        granteeId: session.user.id,
        status: 'active',
        acceptedAt: new Date()
      },
      include: {
        owner: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    });

    // Enviar email de notificação para o proprietário
    try {
      const { sendSharedAccessAccepted } = await import('@/lib/email');
      if (updatedAccess.owner.email) {
        await sendSharedAccessAccepted(
          updatedAccess.owner.email,
          updatedAccess.owner.name || 'Proprietário',
          session.user.name || 'Um usuário',
          session.user.email || '',
          updatedAccess.role as 'viewer' | 'editor' | 'admin'
        );
      }
    } catch (emailError) {
      console.error('Erro ao enviar email de aceitação:', emailError);
      // Não falha a operação se o email não for enviado
    }

    return NextResponse.json({
      success: true,
      access: {
        id: updatedAccess.id,
        owner: updatedAccess.owner,
        role: updatedAccess.role,
        acceptedAt: updatedAccess.acceptedAt
      }
    });

  } catch (error) {
    console.error('Erro ao aceitar convite:', error);
    return NextResponse.json(
      { error: 'Erro ao aceitar convite' },
      { status: 500 }
    );
  }
}
