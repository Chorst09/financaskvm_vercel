import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const creditCardUpdateSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório').optional(),
  cardNumber: z.string().min(1, 'Bandeira é obrigatória').optional(),
  limit: z.number().nonnegative('Limite deve ser positivo').optional(),
  dueDay: z.number().min(1).max(31).optional(),
  closingDay: z.number().min(1).max(31).optional(),
  logoKey: z.string().optional(),
  photoUrl: z.string().optional(),
});

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const card = await prisma.creditCard.findFirst({
      where: {
        id: params.id,
        userId: session.user.id,
      },
      include: {
        transactions: {
          select: { id: true },
        },
      },
    });

    if (!card) {
      return NextResponse.json(
        { error: 'Cartão não encontrado' },
        { status: 404 }
      );
    }

    // Transformar dados para corresponder ao formato esperado
    const transformedCard = {
      ...card,
      bankName: card.name,
      cardFlag: card.cardNumber,
      creditLimit: card.limit,
      dueDateDay: card.dueDay,
    };

    return NextResponse.json(transformedCard);
  } catch (error) {
    console.error('Erro ao buscar cartão:', error);
    return NextResponse.json(
      { error: 'Erro ao buscar cartão' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const body = await request.json();
    console.log('📝 Atualizando cartão:', params.id, 'Dados recebidos:', body);
    
    // Verificar se o cartão pertence ao usuário ANTES da validação
    const existingCard = await prisma.creditCard.findFirst({
      where: {
        id: params.id,
        userId: session.user.id,
      },
    });

    if (!existingCard) {
      console.log('❌ Cartão não encontrado:', params.id, 'para usuário:', session.user.id);
      return NextResponse.json(
        { error: 'Cartão não encontrado' },
        { status: 404 }
      );
    }

    console.log('✅ Cartão encontrado:', existingCard);

    // Validar apenas os campos que foram enviados
    const updateData: any = {};
    
    if (body.name !== undefined) {
      if (typeof body.name !== 'string' || body.name.trim().length === 0) {
        return NextResponse.json(
          { error: 'Nome é obrigatório' },
          { status: 400 }
        );
      }
      updateData.name = body.name.trim();
    }

    if (body.cardNumber !== undefined) {
      if (typeof body.cardNumber !== 'string' || body.cardNumber.trim().length === 0) {
        return NextResponse.json(
          { error: 'Bandeira é obrigatória' },
          { status: 400 }
        );
      }
      updateData.cardNumber = body.cardNumber.trim();
    }

    if (body.limit !== undefined) {
      const limit = Number(body.limit);
      if (isNaN(limit) || limit < 0) {
        return NextResponse.json(
          { error: 'Limite deve ser um número positivo' },
          { status: 400 }
        );
      }
      updateData.limit = limit;
    }

    if (body.dueDay !== undefined) {
      const dueDay = Number(body.dueDay);
      if (isNaN(dueDay) || dueDay < 1 || dueDay > 31) {
        return NextResponse.json(
          { error: 'Dia do vencimento deve ser entre 1 e 31' },
          { status: 400 }
        );
      }
      updateData.dueDay = dueDay;
    }

    if (body.closingDay !== undefined) {
      const closingDay = Number(body.closingDay);
      if (isNaN(closingDay) || closingDay < 1 || closingDay > 31) {
        return NextResponse.json(
          { error: 'Dia do fechamento deve ser entre 1 e 31' },
          { status: 400 }
        );
      }
      updateData.closingDay = closingDay;
    }

    if (body.logoKey !== undefined) {
      updateData.logoKey = body.logoKey;
    }

    if (body.photoUrl !== undefined) {
      updateData.photoUrl = body.photoUrl;
    }

    console.log('💾 Dados para atualização:', updateData);

    const card = await prisma.creditCard.update({
      where: { id: params.id },
      data: updateData,
    });

    console.log('✅ Cartão atualizado com sucesso:', card);

    // Transformar dados para corresponder ao formato esperado
    const transformedCard = {
      ...card,
      bankName: card.name,
      cardFlag: card.cardNumber,
      creditLimit: card.limit,
      dueDateDay: card.dueDay,
    };

    return NextResponse.json(transformedCard);
  } catch (error) {
    console.error('❌ Erro ao atualizar cartão:', error);
    console.error('Stack trace:', error instanceof Error ? error.stack : 'N/A');
    
    // Verificar se é erro de constraint do Prisma
    if (error instanceof Error && error.message.includes('Unique constraint')) {
      return NextResponse.json(
        { error: 'Já existe um cartão com esses dados' },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { error: 'Erro interno do servidor', details: error instanceof Error ? error.message : 'Erro desconhecido' },
      { status: 500 }
    );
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

    console.log('🗑️ Tentando excluir cartão:', params.id, 'para usuário:', session.user.id);

    // Verificar se o cartão pertence ao usuário
    const existingCard = await prisma.creditCard.findFirst({
      where: {
        id: params.id,
        userId: session.user.id,
      },
      include: {
        transactions: {
          select: { id: true },
        },
      },
    });

    if (!existingCard) {
      console.log('❌ Cartão não encontrado:', params.id, 'para usuário:', session.user.id);
      return NextResponse.json(
        { error: 'Cartão não encontrado' },
        { status: 404 }
      );
    }

    console.log('✅ Cartão encontrado:', existingCard.name, 'Transações associadas:', existingCard.transactions.length);

    // Verificar se há transações associadas
    if (existingCard.transactions.length > 0) {
      console.log('⚠️ Cartão tem transações associadas, removendo referências...');
      
      // Remover referências do cartão nas transações (não excluir as transações)
      await prisma.transaction.updateMany({
        where: { creditCardId: params.id },
        data: { creditCardId: null },
      });
      
      console.log('✅ Referências removidas das transações');
    }

    // Excluir o cartão
    await prisma.creditCard.delete({
      where: { id: params.id },
    });

    console.log('✅ Cartão excluído com sucesso:', params.id);

    return NextResponse.json({ 
      success: true, 
      message: 'Cartão excluído com sucesso',
      transactionsUpdated: existingCard.transactions.length 
    });
  } catch (error) {
    console.error('❌ Erro ao excluir cartão:', error);
    console.error('Stack trace:', error instanceof Error ? error.stack : 'N/A');
    
    // Verificar se é erro de constraint do Prisma
    if (error instanceof Error && error.message.includes('Foreign key constraint')) {
      return NextResponse.json(
        { error: 'Não é possível excluir o cartão pois há dados relacionados' },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { error: 'Erro interno do servidor', details: error instanceof Error ? error.message : 'Erro desconhecido' },
      { status: 500 }
    );
  }
}
