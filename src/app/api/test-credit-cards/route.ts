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

    console.log('🔍 Testando operações de cartão de crédito para usuário:', session.user.id);

    // Buscar cartões existentes
    const cards = await prisma.creditCard.findMany({
      where: { userId: session.user.id },
    });

    console.log('📋 Cartões encontrados:', cards);

    if (cards.length === 0) {
      return NextResponse.json({
        message: 'Nenhum cartão encontrado para testar',
        userId: session.user.id,
      });
    }

    const testCard = cards[0];
    console.log('🧪 Testando com cartão:', testCard);

    // Teste 1: Buscar cartão específico
    const getResult = await fetch(`${request.nextUrl.origin}/api/credit-cards/${testCard.id}`, {
      headers: {
        'Cookie': request.headers.get('Cookie') || '',
      },
    });
    
    const getResultData = await getResult.json();
    console.log('✅ GET resultado:', getResult.status, getResultData);

    // Teste 2: Atualizar cartão
    const updateResult = await fetch(`${request.nextUrl.origin}/api/credit-cards/${testCard.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Cookie': request.headers.get('Cookie') || '',
      },
      body: JSON.stringify({
        name: testCard.name + ' (Teste)',
        limit: testCard.limit,
      }),
    });

    const updateResultData = await updateResult.json();
    console.log('✅ PATCH resultado:', updateResult.status, updateResultData);

    return NextResponse.json({
      message: 'Teste concluído',
      tests: {
        get: {
          status: getResult.status,
          success: getResult.ok,
          data: getResultData,
        },
        update: {
          status: updateResult.status,
          success: updateResult.ok,
          data: updateResultData,
        },
      },
    });

  } catch (error) {
    console.error('❌ Erro no teste:', error);
    return NextResponse.json(
      { error: 'Erro no teste', details: error instanceof Error ? error.message : 'Erro desconhecido' },
      { status: 500 }
    );
  }
}