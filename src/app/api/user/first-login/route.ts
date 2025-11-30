import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ isFirstLogin: false });
    }

    const userId = (session.user as any).id;
    
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { 
        createdAt: true,
        googleDriveConnected: true,
      },
    });

    if (!user) {
      return NextResponse.json({ isFirstLogin: false });
    }

    // Considera primeiro login se:
    // 1. Google Drive ainda não foi conectado
    // 2. Conta foi criada há menos de 5 minutos (para garantir que é realmente primeiro login)
    const accountAge = Date.now() - new Date(user.createdAt).getTime();
    const isRecentAccount = accountAge < 5 * 60 * 1000; // 5 minutos
    const isFirstLogin = !user.googleDriveConnected && isRecentAccount;

    console.log('🔍 First Login Check:', {
      userId,
      googleDriveConnected: user.googleDriveConnected,
      accountAge: Math.floor(accountAge / 1000) + 's',
      isRecentAccount,
      isFirstLogin,
    });

    return NextResponse.json({ isFirstLogin });
  } catch (error) {
    console.error('Erro ao verificar primeiro login:', error);
    return NextResponse.json({ isFirstLogin: false });
  }
}
