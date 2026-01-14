import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { randomBytes } from 'crypto';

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
    const { email, role } = body;

    // Validações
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

    // Não pode convidar a si mesmo
    if (email.toLowerCase() === session.user.email?.toLowerCase()) {
      return NextResponse.json(
        { error: 'Você não pode convidar a si mesmo' },
        { status: 400 }
      );
    }

    // Verificar se já existe convite pendente ou acesso ativo
    const existingAccess = await prisma.sharedAccess.findFirst({
      where: {
        ownerId: session.user.id,
        inviteEmail: email.toLowerCase(),
        status: { in: ['pending', 'active'] }
      }
    });

    if (existingAccess) {
      return NextResponse.json(
        { error: 'Já existe um convite pendente ou acesso ativo para este email' },
        { status: 400 }
      );
    }

    // Verificar limite de compartilhamentos (máximo 5)
    const activeAccessesCount = await prisma.sharedAccess.count({
      where: {
        ownerId: session.user.id,
        status: 'active'
      }
    });

    if (activeAccessesCount >= 5) {
      return NextResponse.json(
        { error: 'Você atingiu o limite máximo de 5 compartilhamentos' },
        { status: 400 }
      );
    }

    // Gerar token único
    const inviteToken = randomBytes(32).toString('hex');

    // Criar convite (expira em 7 dias)
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    const sharedAccess = await prisma.sharedAccess.create({
      data: {
        ownerId: session.user.id,
        inviteEmail: email.toLowerCase(),
        inviteToken,
        role,
        status: 'pending',
        expiresAt
      }
    });

    // Enviar email com link de convite
    try {
      const { sendSharedAccessInvite } = await import('@/lib/email');
      await sendSharedAccessInvite(
        email,
        session.user.name || 'Um usuário',
        session.user.email || '',
        role,
        inviteToken
      );
    } catch (emailError) {
      console.error('Erro ao enviar email de convite:', emailError);
      // Não falha a operação se o email não for enviado
    }

    return NextResponse.json({
      success: true,
      inviteId: sharedAccess.id,
      inviteToken: sharedAccess.inviteToken,
      expiresAt: sharedAccess.expiresAt
    });

  } catch (error) {
    console.error('Erro ao criar convite:', error);
    return NextResponse.json(
      { error: 'Erro ao criar convite' },
      { status: 500 }
    );
  }
}
