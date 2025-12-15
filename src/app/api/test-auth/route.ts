import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET() {
  try {
    console.log('🔍 Testando autenticação...');
    
    const session = await getServerSession(authOptions);
    
    console.log('📋 Sessão completa:', {
      hasSession: !!session,
      hasUser: !!session?.user,
      userEmail: session?.user?.email,
      userRole: session?.user ? (session.user as any).role : 'N/A',
      userId: session?.user ? (session.user as any).id : 'N/A',
      userStatus: session?.user ? (session.user as any).status : 'N/A',
    });
    
    if (!session?.user) {
      return NextResponse.json({ 
        error: 'Não autenticado',
        hasSession: false
      }, { status: 401 });
    }

    if ((session.user as any).role !== 'admin') {
      return NextResponse.json({ 
        error: 'Acesso negado - apenas admins',
        userRole: (session.user as any).role,
        hasSession: true
      }, { status: 403 });
    }

    return NextResponse.json({ 
      success: true,
      message: 'Autenticação OK',
      user: {
        id: (session.user as any).id,
        email: session.user.email,
        role: (session.user as any).role,
        status: (session.user as any).status,
      }
    });
  } catch (error) {
    console.error('❌ Erro na autenticação:', error);
    return NextResponse.json({ 
      error: 'Erro interno do servidor',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    }, { status: 500 });
  }
}