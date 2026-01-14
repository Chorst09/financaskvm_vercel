import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    }

    const userId = (session.user as any).id;
    
    if (!userId) {
      return NextResponse.json({ error: 'Sessão inválida' }, { status: 401 });
    }

    console.log('📊 [FORECAST API] Buscando previsões para:', session.user.email);

    // Buscar previsões do banco
    const forecasts = await prisma.forecastItem.findMany({
      where: { userId },
      orderBy: { date: 'desc' }
    });

    console.log(`✅ [FORECAST API] ${forecasts.length} previsões encontradas`);

    // Transformar para o formato esperado pelo frontend
    const formattedForecasts = forecasts.map(f => ({
      id: f.id,
      description: f.description,
      amount: f.amount,
      type: f.type,
      category: f.category,
      date: f.date.toISOString(),
      creditCardId: f.creditCardId || undefined,
      explicitBankName: f.explicitBankName || undefined,
      bankAccountId: f.bankAccountId || undefined,
      isFixed: f.isFixed || false,
      installmentId: f.installmentId || undefined,
      currentInstallment: f.currentInstallment || undefined,
      totalInstallments: f.totalInstallments || undefined
    }));

    return NextResponse.json(formattedForecasts);

  } catch (error) {
    console.error('❌ [FORECAST API] Erro:', error);
    return NextResponse.json({
      error: 'Erro ao buscar previsões',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    }, { status: 500 });
  }
}
