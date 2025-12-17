import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    // Verificar variáveis de ambiente
    const googleClientId = process.env.GOOGLE_CLIENT_ID;
    const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;
    const nextAuthUrl = process.env.NEXTAUTH_URL;
    const nextAuthSecret = process.env.NEXTAUTH_SECRET;
    
    // Verificar se há conflito entre sessão existente e OAuth
    const hasActiveSession = !!session;
    const isGoogleLogin = session ? (session.user as any)?.isGoogleLogin : false;
    
    return NextResponse.json({
      status: 'debug',
      environment: process.env.NODE_ENV,
      timestamp: new Date().toISOString(),
      
      session: {
        exists: hasActiveSession,
        userId: session?.user ? (session.user as any).id : null,
        email: session?.user?.email || null,
        isGoogleLogin: isGoogleLogin,
        expires: session?.expires || null
      },
      
      oauth: {
        googleClientId: {
          configured: !!googleClientId,
          value: googleClientId ? `${googleClientId.substring(0, 30)}...` : null,
          length: googleClientId?.length || 0
        },
        googleClientSecret: {
          configured: !!googleClientSecret,
          length: googleClientSecret?.length || 0,
          startsWithGOCSPX: googleClientSecret?.startsWith('GOCSPX-') || false
        },
        nextAuthUrl: {
          configured: !!nextAuthUrl,
          value: nextAuthUrl || null
        },
        nextAuthSecret: {
          configured: !!nextAuthSecret,
          length: nextAuthSecret?.length || 0
        }
      },
      
      urls: {
        expectedCallback: `${nextAuthUrl}/api/auth/callback/google`,
        currentHost: request.headers.get('host'),
        userAgent: request.headers.get('user-agent')?.substring(0, 100) + '...',
        referer: request.headers.get('referer')
      },
      
      recommendations: {
        sessionConflict: hasActiveSession && !isGoogleLogin ? 
          'Usuário já logado com credenciais. Pode haver conflito ao tentar OAuth.' : null,
        credentialsMismatch: googleClientSecret && !googleClientSecret.startsWith('GOCSPX-') ?
          'Client Secret não parece ser válido (deve começar com GOCSPX-)' : null
      }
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