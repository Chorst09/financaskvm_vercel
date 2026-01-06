import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    console.log('🔍 Testando sessão...');
    
    const session = await getServerSession(authOptions);
    
    console.log('📋 Sessão encontrada:', {
      hasSession: !!session,
      userId: session?.user?.id,
      userEmail: session?.user?.email,
      userName: session?.user?.name,
    });

    return NextResponse.json({
      message: 'Teste de sessão concluído',
      session: session ? {
        userId: session.user?.id,
        userEmail: session.user?.email,
        userName: session.user?.name,
      } : null,
      timestamp: new Date().toISOString(),
    });

  } catch (error) {
    console.error('❌ Erro no teste de sessão:', error);
    return NextResponse.json(
      { error: 'Erro no teste', details: error instanceof Error ? error.message : 'Erro desconhecido' },
      { status: 500 }
    );
  }
}