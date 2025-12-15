import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function DELETE(request: NextRequest) {
  try {
    const { userId } = await request.json();
    
    console.log(`🗑️ Testando exclusão do usuário ${userId}`);

    // Verificar se existe
    const existingUser = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, name: true }
    });

    if (!existingUser) {
      return NextResponse.json({ error: 'Usuário não encontrado' }, { status: 404 });
    }

    // Deletar
    await prisma.user.delete({
      where: { id: userId }
    });

    console.log('✅ Usuário deletado:', existingUser.email);
    return NextResponse.json({ success: true, deletedUser: existingUser });
  } catch (error) {
    console.error('❌ Erro ao deletar:', error);
    return NextResponse.json({ 
      error: 'Erro ao deletar',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    }, { status: 500 });
  }
}