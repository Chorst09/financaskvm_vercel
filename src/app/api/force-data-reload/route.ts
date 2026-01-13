import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    }

    console.log('🔄 [FORCE-DATA-RELOAD] Forçando reload completo para:', session.user?.email);

    // Criar resposta com headers agressivos anti-cache
    const response = NextResponse.json({ 
      success: true, 
      message: 'Reload de dados forçado com sucesso',
      timestamp: new Date().toISOString(),
      user: session.user?.email,
      action: 'FORCE_RELOAD_ALL_DATA'
    });

    // Headers agressivos para evitar qualquer tipo de cache
    response.headers.set('Cache-Control', 'no-cache, no-store, must-revalidate, max-age=0');
    response.headers.set('Pragma', 'no-cache');
    response.headers.set('Expires', '0');
    response.headers.set('Last-Modified', new Date().toUTCString());
    response.headers.set('ETag', `"${Date.now()}"`);
    
    // Headers customizados para forçar refresh no cliente
    response.headers.set('X-Force-Reload', 'true');
    response.headers.set('X-Clear-Cache', 'all');
    response.headers.set('X-Timestamp', Date.now().toString());

    return response;

  } catch (error) {
    console.error('❌ [FORCE-DATA-RELOAD] Erro:', error);
    return NextResponse.json({
      error: 'Erro interno',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    }, { status: 500 });
  }
}