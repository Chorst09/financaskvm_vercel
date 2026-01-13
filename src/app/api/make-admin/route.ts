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

    // Atualizar o usuário para admin
    const updatedUser = await prisma.user.update({
      where: { id: session.user.id },
      data: { 
        role: 'admin',
        status: 'active' // Também ativar o usuário
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        status: true
      }
    });

    console.log('✅ Usuário promovido para admin:', updatedUser);

    return NextResponse.json({ 
      success: true, 
      message: 'Usuário promovido para administrador',
      user: updatedUser
    });
  } catch (error) {
    console.error('❌ Erro ao promover usuário:', error);
    return NextResponse.json(
      { error: 'Erro ao promover usuário para admin' },
      { status: 500 }
    );
  }
}