import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST() {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    // Deletar conta Google do usuário
    await prisma.account.deleteMany({
      where: {
        userId: session.user.id,
        provider: 'google'
      }
    });

    // Atualizar flag no usuário
    await prisma.user.update({
      where: { id: session.user.id },
      data: { googleDriveConnected: false }
    });

    return NextResponse.json({ 
      success: true,
      message: 'Conta Google desconectada com sucesso'
    });
  } catch (error) {
    console.error('Erro ao desconectar Google:', error);
    return NextResponse.json({ 
      error: 'Erro ao desconectar conta Google'
    }, { status: 500 });
  }
}
