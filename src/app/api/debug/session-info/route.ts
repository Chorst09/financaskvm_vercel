import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    console.log('🔍 [DEBUG] Verificando informações da sessão...');
    
    const session = await getServerSession(authOptions);
    
    console.log('📋 [DEBUG] Sessão completa:', JSON.stringify(session, null, 2));
    
    if (!session) {
      return NextResponse.json({ 
        error: 'Nenhuma sessão encontrada',
        hasSession: false 
      });
    }

    if (!session.user) {
      return NextResponse.json({ 
        error: 'Sessão sem usuário',
        hasSession: true,
        hasUser: false,
        session: session
      });
    }

    const userId = (session.user as any).id;
    console.log('👤 [DEBUG] User ID da sessão:', userId);

    if (!userId) {
      return NextResponse.json({ 
        error: 'Sessão sem ID do usuário',
        hasSession: true,
        hasUser: true,
        user: session.user,
        userId: userId
      });
    }

    // Verificar se o usuário existe no banco
    const userInDb = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        status: true,
        licenseStatus: true,
        createdAt: true,
        updatedAt: true
      }
    });

    console.log('🗄️ [DEBUG] Usuário no banco:', userInDb);

    if (!userInDb) {
      return NextResponse.json({ 
        error: 'Usuário da sessão não existe no banco de dados',
        sessionUserId: userId,
        userExists: false
      });
    }

    // Verificar dados do usuário
    const userDataCounts = {
      transactions: await prisma.transaction.count({ where: { userId } }),
      bankAccounts: await prisma.bankAccount.count({ where: { userId } }),
      creditCards: await prisma.creditCard.count({ where: { userId } }),
      forecastItems: await prisma.forecastItem.count({ where: { userId } }),
      categories: await prisma.category.count({ where: { userId } }),
      vehicles: await prisma.vehicle.count({ where: { userId } }),
      investments: await prisma.investment.count({ where: { userId } }),
    };

    console.log('📊 [DEBUG] Contagem de dados:', userDataCounts);

    return NextResponse.json({
      success: true,
      session: {
        hasSession: true,
        hasUser: true,
        userId: userId,
        email: session.user.email,
        name: session.user.name,
        role: (session.user as any).role
      },
      userInDatabase: userInDb,
      dataCounts: userDataCounts,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('❌ [DEBUG] Erro ao verificar sessão:', error);
    return NextResponse.json({
      error: 'Erro interno',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
      stack: error instanceof Error ? error.stack : undefined
    }, { status: 500 });
  }
}