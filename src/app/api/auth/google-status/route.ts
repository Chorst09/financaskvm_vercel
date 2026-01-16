import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ 
        connected: false,
        email: null 
      });
    }

    // Buscar conta Google do usuário
    const account = await prisma.account.findFirst({
      where: {
        userId: session.user.id,
        provider: 'google'
      },
      select: {
        access_token: true,
        user: {
          select: {
            email: true
          }
        }
      }
    });

    if (account && account.access_token) {
      return NextResponse.json({ 
        connected: true,
        email: account.user.email
      });
    }

    return NextResponse.json({ 
      connected: false,
      email: null
    });
  } catch (error) {
    console.error('Erro ao verificar status Google:', error);
    return NextResponse.json({ 
      connected: false,
      email: null
    });
  }
}
