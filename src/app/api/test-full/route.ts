import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    console.log('🔍 Teste completo - Autenticação + Prisma...');
    
    // 1. Testar autenticação
    const session = await getServerSession(authOptions);
    
    console.log('📋 Sessão:', {
      hasSession: !!session,
      hasUser: !!session?.user,
      userEmail: session?.user?.email,
      userRole: session?.user ? (session.user as any).role : 'N/A',
    });
    
    if (!session?.user) {
      return NextResponse.json({ 
        error: 'Não autenticado',
        step: 'authentication'
      }, { status: 401 });
    }

    if ((session.user as any).role !== 'admin') {
      return NextResponse.json({ 
        error: 'Acesso negado - apenas admins',
        step: 'authorization',
        userRole: (session.user as any).role
      }, { status: 403 });
    }

    // 2. Testar Prisma
    console.log('🔍 Testando Prisma...');
    const userCount = await prisma.user.count();
    console.log(`✅ ${userCount} usuários no banco`);

    // 3. Buscar usuários
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        status: true,
        role: true,
      },
      take: 5
    });

    return NextResponse.json({ 
      success: true,
      message: 'Teste completo OK',
      auth: {
        userId: (session.user as any).id,
        email: session.user.email,
        role: (session.user as any).role,
      },
      database: {
        userCount,
        sampleUsers: users
      }
    });
  } catch (error) {
    console.error('❌ Erro no teste completo:', error);
    return NextResponse.json({ 
      error: 'Erro interno do servidor',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
      stack: error instanceof Error ? error.stack : undefined
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    console.log('🔍 Teste POST - Simulando operação de usuário...');
    
    // 1. Testar autenticação
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ 
        error: 'Não autenticado'
      }, { status: 401 });
    }

    if ((session.user as any).role !== 'admin') {
      return NextResponse.json({ 
        error: 'Acesso negado - apenas admins'
      }, { status: 403 });
    }

    // 2. Pegar dados do request
    const { userId, action, data } = await request.json();
    
    console.log('📝 Dados recebidos:', { userId, action, data });

    if (!userId) {
      return NextResponse.json({ 
        error: 'ID do usuário é obrigatório'
      }, { status: 400 });
    }

    // 3. Verificar se usuário existe
    const existingUser = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, email: true, status: true }
    });

    if (!existingUser) {
      return NextResponse.json({ 
        error: 'Usuário não encontrado'
      }, { status: 404 });
    }

    // 4. Simular operação baseada na ação
    let result;
    switch (action) {
      case 'update':
        result = await prisma.user.update({
          where: { id: userId },
          data: data,
          select: {
            id: true,
            name: true,
            email: true,
            status: true,
            role: true,
          }
        });
        break;
      case 'delete':
        // Não permitir deletar o próprio usuário
        if (userId === (session.user as any).id) {
          return NextResponse.json({ 
            error: 'Não é possível deletar sua própria conta'
          }, { status: 400 });
        }
        await prisma.user.delete({ where: { id: userId } });
        result = { deleted: true };
        break;
      default:
        return NextResponse.json({ 
          error: 'Ação inválida'
        }, { status: 400 });
    }

    return NextResponse.json({ 
      success: true,
      action,
      result
    });
  } catch (error) {
    console.error('❌ Erro no teste POST:', error);
    return NextResponse.json({ 
      error: 'Erro interno do servidor',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    }, { status: 500 });
  }
}