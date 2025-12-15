import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    console.log('🔍 Testando conexão com Prisma...');

    // Testar conexão básica
    const userCount = await prisma.user.count();
    console.log(`✅ Conexão OK - ${userCount} usuários no banco`);

    // Buscar um usuário específico
    const firstUser = await prisma.user.findFirst({
      select: {
        id: true,
        name: true,
        email: true,
        status: true,
      }
    });

    return NextResponse.json({ 
      success: true,
      userCount,
      firstUser,
      message: 'Prisma funcionando corretamente'
    });
  } catch (error) {
    console.error('❌ Erro no Prisma:', error);
    return NextResponse.json({ 
      error: 'Erro no Prisma',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const { userId, status } = await request.json();
    
    console.log(`🔄 Testando atualização do usuário ${userId} para status ${status}`);

    const user = await prisma.user.update({
      where: { id: userId },
      data: { status },
      select: {
        id: true,
        name: true,
        email: true,
        status: true,
      }
    });

    console.log('✅ Usuário atualizado:', user);
    return NextResponse.json({ success: true, user });
  } catch (error) {
    console.error('❌ Erro ao atualizar:', error);
    return NextResponse.json({ 
      error: 'Erro ao atualizar',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    }, { status: 500 });
  }
}