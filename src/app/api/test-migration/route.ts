import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET() {
  return NextResponse.json({ 
    status: 'API funcionando',
    timestamp: new Date().toISOString()
  });
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const body = await request.json();
    
    return NextResponse.json({
      success: true,
      message: 'API de migração funcionando',
      userId: session.user.id,
      receivedData: Object.keys(body),
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Erro na API de teste:', error);
    return NextResponse.json({ 
      error: 'Erro interno',
      details: error.message 
    }, { status: 500 });
  }
}