import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    console.log('Criando usuário:', session.user.id);

    // Verificar se usuário já existe
    const existingUser = await prisma.user.findUnique({
      where: { id: session.user.id }
    });

    if (existingUser) {
      return NextResponse.json({ 
        success: true, 
        message: 'Usuário já existe',
        user: existingUser 
      });
    }

    // Criar usuário
    const newUser = await prisma.user.create({
      data: {
        id: session.user.id,
        email: session.user.email || 'chorstconsult@gmail.com',
        name: session.user.name || 'Carlos Horst',
        emailVerified: new Date()
      }
    });

    return NextResponse.json({ 
      success: true, 
      message: 'Usuário criado com sucesso',
      user: newUser 
    });

  } catch (error: any) {
    console.error('Erro ao criar usuário:', error);
    return NextResponse.json({ 
      error: 'Erro ao criar usuário',
      details: error.message 
    }, { status: 500 });
  }
}