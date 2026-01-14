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
    const { accessId } = body;

    if (!accessId) {
      return NextResponse.json(
        { error: 'ID do acesso é obrigatório' },
        { status: 400 }
      );
    }

    // Buscar acesso
    const access = await prisma.sharedAccess.findUnique({
      where: { id: accessId },
      include: {
        grantee: {
          select: {
            email: true,
            name: true
          }
        }
      }
    });

    if (!access) {
      return NextResponse.json(
        { error: 'Acesso não encontrado' },
        { status: 404 }
      );
    }

    // Verificar se é o proprietário
    if (access.ownerId !== session.user.id) {
      return NextResponse.json(
        { error: 'Apenas o proprietário pode revogar acessos' },
        { status: 403 }
      );
    }

    // Revogar acesso
    await prisma.sharedAccess.update({
      where: { id: accessId },
      data: {
        status: 'revoked',
        revokedAt: new Date()
      }
    });

    // Enviar email de notificação para o usuário que perdeu o acesso
    try {
      const { sendSharedAccessRevoked } = await import('@/lib/email');
      if (access.grantee?.email) {
        await sendSharedAccessRevoked(
          access.grantee.email,
          access.grantee.name || 'Usuário',
          session.user.name || 'Proprietário'
        );
      }
    } catch (emailError) {
      console.error('Erro ao enviar email de revogação:', emailError);
      // Não falha a operação se o email não for enviado
    }

    return NextResponse.json({
      success: true,
      message: 'Acesso revogado com sucesso'
    });

  } catch (error) {
    console.error('Erro ao revogar acesso:', error);
    return NextResponse.json(
      { error: 'Erro ao revogar acesso' },
      { status: 500 }
    );
  }
}
