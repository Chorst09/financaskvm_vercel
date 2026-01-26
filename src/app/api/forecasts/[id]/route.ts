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
    
    // Limpar valores especiais antes de salvar
    const cleanData = {
      ...data,
      creditCardId: data.creditCardId && data.creditCardId !== 'NO_CARD_SELECTED' ? data.creditCardId : null,
      explicitBankName: (!data.creditCardId || data.creditCardId === 'NO_CARD_SELECTED') ? data.explicitBankName : null,
      bankAccountId: data.bankAccountId && data.bankAccountId !== 'none' ? data.bankAccountId : null,
    };
    
    console.log('🧹 [FORECAST API UPDATE] Dados limpos:', JSON.stringify(cleanData, null, 2));
    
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