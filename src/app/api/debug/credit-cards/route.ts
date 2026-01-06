import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    console.log('🔍 Debug Credit Cards - Iniciando...');
    
    const session = await getServerSession(authOptions);
    console.log('👤 Sessão:', session ? 'Encontrada' : 'Não encontrada');

    if (!session?.user?.id) {
      return NextResponse.json({ 
        error: 'Não autorizado',
        session: !!session,
        userId: session?.user?.id 
      }, { status: 401 });
    }

    console.log('🔍 Verificando conexão com banco...');
    
    // Teste de conexão básica
    const userTest = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { id: true, email: true }
    });
    
    console.log('👤 Usuário encontrado:', userTest ? 'Sim' : 'Não');

    // Teste de busca de cartões
    const cards = await prisma.creditCard.findMany({
      where: { userId: session.user.id },
      select: {
        id: true,
        name: true,
        cardNumber: true,
        limit: true,
        dueDay: true,
        closingDay: true,
        userId: true
      }
    });

    console.log('💳 Cartões encontrados:', cards.length);

    // Teste de criação (simulado)
    const testData = {
      name: 'Teste Card',
      cardNumber: 'Visa Test',
      limit: 1000,
      dueDay: 15,
      closingDay: 10,
      userId: session.user.id
    };

    console.log('🧪 Dados de teste preparados:', testData);

    return NextResponse.json({
      success: true,
      debug: {
        hasSession: !!session,
        userId: session.user.id,
        userExists: !!userTest,
        cardsCount: cards.length,
        cards: cards,
        testData: testData,
        environment: process.env.NODE_ENV,
        databaseUrl: process.env.DATABASE_URL ? 'Definida' : 'Não definida'
      }
    });

  } catch (error) {
    console.error('❌ Erro no debug:', error);
    return NextResponse.json({
      error: 'Erro no debug',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
      stack: error instanceof Error ? error.stack : undefined
    }, { status: 500 });
  }
}