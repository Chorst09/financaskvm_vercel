import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    console.log('🔍 Testando NextAuth...');
    
    // Testar se conseguimos obter a sessão
    const session = await getServerSession(authOptions);
    
    return NextResponse.json({
      success: true,
      hasSession: !!session,
      session: session,
      authOptions: {
        providers: authOptions.providers?.length || 0,
        pages: authOptions.pages,
        debug: authOptions.debug,
      },
      environment: process.env.NODE_ENV,
      nextauth: {
        url: process.env.NEXTAUTH_URL,
        secret: process.env.NEXTAUTH_SECRET ? 'set' : 'not set',
      },
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('❌ Erro no teste NextAuth:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined,
      timestamp: new Date().toISOString()
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();
    
    console.log('🔍 Testando autenticação NextAuth para:', email);
    
    // Importar o provider de credentials diretamente
    const { authOptions } = await import('@/lib/auth');
    const credentialsProvider = authOptions.providers?.find(p => p.id === 'credentials');
    
    if (!credentialsProvider || !('authorize' in credentialsProvider)) {
      return NextResponse.json({
        success: false,
        error: 'Credentials provider não encontrado'
      }, { status: 500 });
    }
    
    // Testar a função authorize diretamente
    const result = await credentialsProvider.authorize({ email, password }, {});
    
    return NextResponse.json({
      success: !!result,
      user: result,
      message: result ? 'Autenticação NextAuth funcionando' : 'Falha na autenticação NextAuth'
    });

  } catch (error) {
    console.error('❌ Erro no teste de autenticação NextAuth:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined
    }, { status: 500 });
  }
}