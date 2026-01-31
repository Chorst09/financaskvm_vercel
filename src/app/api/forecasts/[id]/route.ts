import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const data = await request.json();
    
    console.log('📥 [FORECAST API UPDATE] Dados recebidos:', JSON.stringify(data, null, 2));
    
    // Buscar a previsão original para comparar
    const originalForecast = await prisma.forecastItem.findUnique({
      where: { 
        id: params.id,
        userId: session.user.id 
      }
    });

    if (!originalForecast) {
      return NextResponse.json({ error: 'Previsão não encontrada' }, { status: 404 });
    }
    
    // Limpar valores especiais antes de salvar
    const cleanData = {
      ...data,
      creditCardId: data.creditCardId && data.creditCardId !== 'NO_CARD_SELECTED' ? data.creditCardId : null,
      explicitBankName: (!data.creditCardId || data.creditCardId === 'NO_CARD_SELECTED') ? data.explicitBankName : null,
      bankAccountId: data.bankAccountId && data.bankAccountId !== 'none' ? data.bankAccountId : null,
    };
    
    console.log('🧹 [FORECAST API UPDATE] Dados limpos:', JSON.stringify(cleanData, null, 2));
    
    // Atualizar a previsão atual
    const forecast = await prisma.forecastItem.update({
      where: { 
        id: params.id,
        userId: session.user.id 
      },
      data: {
        ...cleanData,
        date: cleanData.date ? new Date(cleanData.date) : undefined,
        dueDate: cleanData.dueDate ? new Date(cleanData.dueDate) : null
      }
    });

    console.log('✅ [FORECAST API UPDATE] Previsão atualizada:', forecast.id);

    // Se a data de vencimento foi alterada e é uma previsão recorrente
    const dueDateChanged = cleanData.dueDate && 
      originalForecast.dueDate && 
      new Date(cleanData.dueDate).getTime() !== new Date(originalForecast.dueDate).getTime();

    if (dueDateChanged && (originalForecast.isRecurring || originalForecast.isInstallment)) {
      console.log('🔄 [FORECAST API UPDATE] Data de vencimento alterada em previsão recorrente/parcelada');
      
      const currentDate = new Date(originalForecast.date);
      const newDueDate = new Date(cleanData.dueDate);
      const dueDateDay = newDueDate.getDate();
      
      // Buscar todas as previsões futuras com mesma descrição, categoria e valor
      const futureForecastsQuery: any = {
        userId: session.user.id,
        id: { not: params.id },
        description: originalForecast.description,
        category: originalForecast.category,
        amount: originalForecast.amount,
        date: { gt: currentDate }
      };

      // Se for cartão de crédito, incluir no filtro
      if (originalForecast.creditCardId) {
        futureForecastsQuery.creditCardId = originalForecast.creditCardId;
      }

      const futureForecasts = await prisma.forecastItem.findMany({
        where: futureForecastsQuery,
        orderBy: { date: 'asc' }
      });

      console.log(`📅 [FORECAST API UPDATE] Encontradas ${futureForecasts.length} previsões futuras para atualizar`);

      // Atualizar a data de vencimento de todas as previsões futuras
      for (const futureForecast of futureForecasts) {
        const forecastDate = new Date(futureForecast.date);
        const newFutureDueDate = new Date(forecastDate.getFullYear(), forecastDate.getMonth(), dueDateDay);
        
        await prisma.forecastItem.update({
          where: { id: futureForecast.id },
          data: { dueDate: newFutureDueDate }
        });
        
        console.log(`✅ [FORECAST API UPDATE] Atualizada previsão ${futureForecast.id} para vencimento dia ${dueDateDay}`);
      }

      console.log('✅ [FORECAST API UPDATE] Todas as previsões futuras foram atualizadas');
    }

    return NextResponse.json(forecast);
  } catch (error) {
    console.error('❌ [FORECAST API UPDATE] Erro ao atualizar previsão:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    await prisma.forecastItem.delete({
      where: { 
        id: params.id,
        userId: session.user.id 
      }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Erro ao deletar previsão:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}