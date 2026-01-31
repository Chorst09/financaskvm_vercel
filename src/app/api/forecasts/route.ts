import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const forecasts = await prisma.forecastItem.findMany({
      where: { userId: session.user.id },
      orderBy: { date: 'desc' }
    });

    return NextResponse.json(forecasts);
  } catch (error) {
    console.error('Erro ao buscar previsões:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const data = await request.json();
    
    console.log('📥 [FORECAST API] Dados recebidos:', JSON.stringify(data, null, 2));
    
    // Limpar valores especiais antes de salvar
    const cleanData = {
      ...data,
      creditCardId: data.creditCardId && data.creditCardId !== 'NO_CARD_SELECTED' ? data.creditCardId : null,
      explicitBankName: (!data.creditCardId || data.creditCardId === 'NO_CARD_SELECTED') ? data.explicitBankName : null,
      bankAccountId: data.bankAccountId && data.bankAccountId !== 'none' ? data.bankAccountId : null,
    };
    
    console.log('🧹 [FORECAST API] Dados limpos:', JSON.stringify(cleanData, null, 2));
    
    const forecast = await prisma.forecastItem.create({
      data: {
        ...cleanData,
        userId: session.user.id,
        date: new Date(cleanData.date),
        dueDate: cleanData.dueDate ? new Date(cleanData.dueDate) : null
      }
    });

    console.log('✅ [FORECAST API] Previsão criada:', forecast.id);

    return NextResponse.json(forecast, { status: 201 });
  } catch (error) {
    console.error('❌ [FORECAST API] Erro ao criar previsão:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}