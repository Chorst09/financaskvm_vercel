import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    }

    const userId = (session.user as any).id;
    
    await prisma.user.update({
      where: { id: userId },
      data: { googleDriveConnected: true },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Erro ao marcar Google Drive como conectado:', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}
