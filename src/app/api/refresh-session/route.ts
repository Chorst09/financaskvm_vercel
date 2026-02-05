import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    // Buscar dados mais recentes do usuário
    const freshUser = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        status: true,
        licenseStatus: true,
        googleDriveConnected: true
      }
    });

    if (!freshUser) {
      return NextResponse.json({ error: 'Usuário não encontrado' }, { status: 404 });
    }

    // Retornar dados para o frontend atualizar
    return NextResponse.json({
      success: true,
      user: freshUser,
      message: 'Sessão atualizada. Por favor, recarregue a página.'
    });
  } catch (error) {
    console.error('❌ Erro ao atualizar sessão:', error);
    return NextResponse.json(
      { error: 'Erro ao atualizar sessão' },
      { status: 500 }
    );
  }
}
