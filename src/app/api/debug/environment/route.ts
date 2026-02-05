import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    // Só permitir para usuários logados
    if (!session?.user) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const envInfo = {
      nodeEnv: process.env.NODE_ENV,
      nextauthUrl: process.env.NEXTAUTH_URL,
      nextauthSecret: process.env.NEXTAUTH_SECRET ? '***SET***' : 'NOT_SET',
      databaseUrl: process.env.DATABASE_URL ? '***SET***' : 'NOT_SET',
      googleClientId: process.env.GOOGLE_CLIENT_ID ? '***SET***' : 'NOT_SET',
      googleClientSecret: process.env.GOOGLE_CLIENT_SECRET ? '***SET***' : 'NOT_SET',
      timestamp: new Date().toISOString(),
      userRole: (session.user as any)?.role || 'undefined',
      userId: session.user.id || 'undefined',
      userEmail: session.user.email || 'undefined'
    };

    return NextResponse.json(envInfo);
  } catch (error) {
    console.error('❌ Erro ao verificar environment:', error);
    return NextResponse.json({ 
      error: 'Erro interno do servidor',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    }, { status: 500 });
  }
}