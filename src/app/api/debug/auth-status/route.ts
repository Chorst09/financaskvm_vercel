import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    // Verificar sessão atual
    const session = await getServerSession(authOptions);
    
    // Verificar se há um email específico na query
    const url = new URL(request.url);
    const testEmail = url.searchParams.get('email');
    
    let userInfo = null;
    if (testEmail) {
      try {
        userInfo = await prisma.user.findUnique({
          where: { email: testEmail },
          select: {
            id: true,
            email: true,
            name: true,
            status: true,
            licenseStatus: true,
            role: true,
            createdAt: true,
            updatedAt: true
          }
        });
      } catch (error) {
        console.error('Erro ao buscar usuário:', error);
      }
    }

    return NextResponse.json({
      session: session ? {
        user: session.user,
        expires: session.expires
      } : null,
      isAuthenticated: !!session,
      testEmail,
      userInfo,
      authConfig: {
        hasGoogleProvider: !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET),
        nextAuthUrl: process.env.NEXTAUTH_URL?.trim(),
        environment: process.env.NODE_ENV
      },
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Erro no debug de auth:', error);
    return NextResponse.json(
      { 
        error: 'Erro interno do servidor',
        details: error instanceof Error ? error.message : 'unknown',
        timestamp: new Date().toISOString()
      },
      { status: 500 }
    );
  }
}