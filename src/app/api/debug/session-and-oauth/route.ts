import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    // Verificar sessão atual
    const session = await getServerSession(authOptions);
    
    // Verificar configuração do NextAuth
    const googleClientId = process.env.GOOGLE_CLIENT_ID;
    const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;
    const nextAuthUrl = process.env.NEXTAUTH_URL;
    const nextAuthSecret = process.env.NEXTAUTH_SECRET;
    
    // Verificar se o provider do Google está configurado
    const hasGoogleProvider = authOptions.providers.some(
      provider => provider.id === 'google'
    );
    
    return NextResponse.json({
      session: {
        exists: !!session,
        user: session?.user ? {
          id: (session.user as any).id,
          email: session.user.email,
          name: session.user.name,
          role: (session.user as any).role,
          status: (session.user as any).status,
          googleDriveConnected: (session.user as any).googleDriveConnected
        } : null
      },
      nextAuth: {
        hasGoogleProvider,
        providersCount: authOptions.providers.length,
        strategy: authOptions.session?.strategy,
        adapter: !!authOptions.adapter
      },
      environment: {
        nodeEnv: process.env.NODE_ENV,
        vercel: process.env.VERCEL === '1',
        hasClientId: !!googleClientId,
        hasClientSecret: !!googleClientSecret,
        hasNextAuthUrl: !!nextAuthUrl,
        hasNextAuthSecret: !!nextAuthSecret,
        clientIdPrefix: googleClientId?.substring(0, 20) + '...',
        nextAuthUrl: nextAuthUrl
      },
      urls: {
        signInUrl: `${nextAuthUrl}/api/auth/signin/google`,
        callbackUrl: `${nextAuthUrl}/api/auth/callback/google`
      },
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Erro no debug de sessão e OAuth:', error);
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