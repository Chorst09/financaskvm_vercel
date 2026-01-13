import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    console.log('🔍 Debug da Sessão:');
    console.log('Session completa:', JSON.stringify(session, null, 2));
    
    if (!session?.user?.id) {
      return NextResponse.json({ 
        error: 'Sessão não encontrada',
        session: session,
        hasUser: !!session?.user,
        hasUserId: !!session?.user?.id
      });
    }

    // Verificar se o usuário existe no banco
    const userInDb = await prisma.user.findUnique({
      where: { id: session.user.id }
    });

    console.log('👤 Usuário no banco:', userInDb);

    // Verificar dados existentes
    const existingData = {
      bankAccounts: await prisma.bankAccount.count({ where: { userId: session.user.id } }),
      creditCards: await prisma.creditCard.count({ where: { userId: session.user.id } }),
      forecastItems: await prisma.forecastItem.count({ where: { userId: session.user.id } }),
      transactions: await prisma.transaction.count({ where: { userId: session.user.id } }),
      categories: await prisma.category.count({ where: { userId: session.user.id } })
    };

    console.log('📊 Dados existentes:', existingData);

    return NextResponse.json({
      success: true,
      session: {
        userId: session.user.id,
        userEmail: session.user.email,
        userName: session.user.name
      },
      userInDb: !!userInDb,
      userDetails: userInDb,
      existingData
    });

  } catch (error: any) {
    console.error('❌ Erro no debug:', error);
    return NextResponse.json({ 
      error: 'Erro interno do servidor',
      details: error.message 
    }, { status: 500 });
  }
}