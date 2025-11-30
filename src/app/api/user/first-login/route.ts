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

    // Considera primeiro login se Google Drive ainda não foi conectado
    const isFirstLogin = !user.googleDriveConnected;

    console.log('🔍 First Login Check:', {
      userId,
      googleDriveConnected: user.googleDriveConnected,
      isFirstLogin,
    });

    return NextResponse.json({ isFirstLogin });
  } catch (error) {
    console.error('Erro ao verificar primeiro login:', error);
    return NextResponse.json({ isFirstLogin: false });
  }
}
