import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    console.log('🔍 [TEST-SESSION] Iniciando teste de sessão...');
    
    const session = await getServerSession(authOptions);
    console.log('👤 [TEST-SESSION] Sessão obtida:', {
      hasSession: !!session,
      hasUser: !!session?.user,
      hasUserId: !!session?.user?.id,
      userId: session?.user?.id,
      userEmail: session?.user?.email,
      userRole: (session?.user as any)?.role
    });

    if (!session?.user?.id) {
      console.log('❌ [TEST-SESSION] Não autorizado - sessão inválida');
      return NextResponse.json({ 
        error: 'Não autorizado',
        sessionExists: !!session,
        userExists: !!session?.user,
        userIdExists: !!session?.user?.id
      }, { status: 401 });
    }

    console.log('🔍 [TEST-SESSION] Verificando se usuário existe no banco...');
    const userExists = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { 
        id: true, 
        email: true, 
        name: true, 
        role: true, 
        status: true 
      }
    });
    
    console.log('👤 [TEST-SESSION] Usuário no banco:', userExists);

    if (!userExists) {
      console.log('❌ [TEST-SESSION] Usuário não encontrado no banco');
      return NextResponse.json({ 
        error: 'Usuário não encontrado',
        sessionUserId: session.user.id
      }, { status: 400 });
    }

    // Testar uma consulta simples de dados
    console.log('🔍 [TEST-SESSION] Testando consulta de dados...');
    const [
      bankAccountsCount,
      creditCardsCount,
      vehiclesCount,
      transactionsCount,
      forecastsCount
    ] = await Promise.all([
      prisma.bankAccount.count({ where: { userId: session.user.id } }),
      prisma.creditCard.count({ where: { userId: session.user.id } }),
      prisma.vehicle.count({ where: { userId: session.user.id } }),
      prisma.transaction.count({ where: { userId: session.user.id } }),
      prisma.forecastItem.count({ where: { userId: session.user.id } })
    ]);

    console.log('📊 [TEST-SESSION] Contadores de dados:', {
      bankAccounts: bankAccountsCount,
      creditCards: creditCardsCount,
      vehicles: vehiclesCount,
      transactions: transactionsCount,
      forecasts: forecastsCount
    });

    return NextResponse.json({
      success: true,
      session: {
        userId: session.user.id,
        email: session.user.email,
        name: session.user.name,
        role: (session.user as any)?.role
      },
      user: userExists,
      dataCounts: {
        bankAccounts: bankAccountsCount,
        creditCards: creditCardsCount,
        vehicles: vehiclesCount,
        transactions: transactionsCount,
        forecasts: forecastsCount
      }
    });

  } catch (error: any) {
    console.error('❌ [TEST-SESSION] Erro:', error);
    return NextResponse.json(
      { 
        error: 'Erro interno', 
        details: error.message,
        stack: error.stack 
      },
      { status: 500 }
    );
  }
}