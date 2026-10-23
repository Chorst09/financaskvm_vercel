import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-unified';

export async function GET(request: NextRequest) {
  try {
    console.log('🧪 [TEST-VEHICLES] GET request recebido');
    
    // Testar sem autenticação primeiro
    return NextResponse.json({ 
      message: 'API de teste funcionando',
      timestamp: new Date().toISOString(),
      method: 'GET'
    });

  } catch (error) {
    console.error('❌ [TEST-VEHICLES] Erro:', error);
    return NextResponse.json({
      error: 'Erro no teste',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    console.log('🧪 [TEST-VEHICLES] POST request recebido');
    
    const body = await request.json();
    console.log('📝 [TEST-VEHICLES] Body:', body);
    
    // Testar autenticação
    const session = await getServerSession(authOptions);
    console.log('🔐 [TEST-VEHICLES] Sessão:', session ? 'Encontrada' : 'Não encontrada');
    
    if (!session || !session.user) {
      console.log('❌ [TEST-VEHICLES] Não autenticado');
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    }

    const userId = (session.user as any).id;
    console.log('👤 [TEST-VEHICLES] User ID:', userId);
    
    return NextResponse.json({ 
      message: 'Teste POST bem-sucedido',
      timestamp: new Date().toISOString(),
      method: 'POST',
      user: {
        id: userId,
        email: session.user.email,
        name: session.user.name
      },
      receivedData: body
    });

  } catch (error) {
    console.error('❌ [TEST-VEHICLES] Erro:', error);
    return NextResponse.json({
      error: 'Erro no teste POST',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    }, { status: 500 });
  }
}
