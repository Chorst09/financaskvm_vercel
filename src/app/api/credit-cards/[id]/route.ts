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
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { id } = await params;

    // Validar se o ID foi fornecido e tem formato válido
    if (!id || typeof id !== 'string') {
      return NextResponse.json(
        { error: 'ID do cartão é obrigatório' },
        { status: 400 }
      );
    }

    const trimmedId = id.trim();
    
    // Validar formato básico do CUID
    if (!trimmedId || trimmedId.length < 20 || !trimmedId.startsWith('c')) {
      return NextResponse.json(
        { error: 'ID do cartão tem formato inválido' },
        { status: 400 }
      );
    }

    const card = await prisma.creditCard.findFirst({
      where: {
        id: trimmedId,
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
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { id } = await params;

    // Validar se o ID foi fornecido e tem formato válido
    if (!id || typeof id !== 'string') {
      return NextResponse.json(
        { error: 'ID do cartão é obrigatório' },
        { status: 400 }
      );
    }

    const trimmedId = id.trim();
    
    // Validar formato básico do CUID (começa com 'c' e tem pelo menos 20 caracteres)
    if (!trimmedId || trimmedId.length < 20 || !trimmedId.startsWith('c')) {
      console.error('❌ ID do cartão com formato inválido:', trimmedId);
      return NextResponse.json(
        { error: 'ID do cartão tem formato inválido' },
        { status: 400 }
      );
    }

    const body = await request.json();
    console.log('📝 Atualizando cartão:', params.id, 'Dados recebidos:', body);
    
    // Verificar se o cartão pertence ao usuário ANTES da validação
    const existingCard = await prisma.creditCard.findFirst({
      where: {
        id: trimmedId,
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
      
      const newCardNumber = body.cardNumber.trim();
      updateData.cardNumber = newCardNumber;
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
    console.log('🔑 ID do cartão para update:', trimmedId, 'Tipo:', typeof trimmedId, 'Válido:', !!trimmedId);
    console.log('👤 ID do usuário:', session.user.id);

    // Verificar se o ID é válido antes de tentar o update
    if (!trimmedId || trimmedId.trim() === '') {
      console.error('❌ ID do cartão inválido:', trimmedId);
      return NextResponse.json(
        { error: 'ID do cartão inválido' },
        { status: 400 }
      );
    }

    let card;
    try {
      // Tentar update com ID simples primeiro
      card = await prisma.creditCard.update({
        where: { id: trimmedId },
        data: updateData,
      });
    } catch (updateError) {
      console.error('❌ Erro no update com ID simples:', updateError);
      
      // Se falhar, tentar com a chave composta userId + cardNumber
      if (existingCard.cardNumber && updateData.cardNumber === undefined) {
        console.log('🔄 Tentando update com chave composta...');
        try {
          card = await prisma.creditCard.update({
            where: { 
              userId_cardNumber: {
                userId: session.user.id,
                cardNumber: existingCard.cardNumber
              }
            },
            data: updateData,
          });
        } catch (compoundError) {
          console.error('❌ Erro no update com chave composta:', compoundError);
          throw updateError; // Lançar o erro original
        }
      } else {
        throw updateError; // Lançar o erro original
      }
    }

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
    if (error instanceof Error) {
      if (error.message.includes('Unique constraint') || error.message.includes('unique constraint')) {
        return NextResponse.json(
          { error: 'Já existe um cartão com esses dados' },
          { status: 409 }
        );
      }
      
      if (error.message.includes('CreditCardWhereUniqueInput')) {
        console.error('❌ Erro de identificação única do cartão:', error.message);
        return NextResponse.json(
          { error: 'Erro na identificação do cartão. Tente novamente.' },
          { status: 400 }
        );
      }
      
      // Erros de conexão com banco de dados
      if (error.message.includes('connection') || error.message.includes('timeout') || error.message.includes('ECONNRESET')) {
        console.error('❌ Erro de conexão com banco de dados:', error.message);
        return NextResponse.json(
          { error: 'Erro temporário de conexão. Tente novamente em alguns segundos.' },
          { status: 503 }
        );
      }
    }

    return NextResponse.json(
      { error: 'Erro interno do servidor', details: error instanceof Error ? error.message : 'Erro desconhecido' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      console.log('❌ DELETE: Usuário não autenticado');
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { id } = await params;
    console.log('🗑️ DELETE: Recebido ID:', id, 'Tipo:', typeof id, 'Comprimento:', id?.length);

    // Validar se o ID foi fornecido
    if (!id || typeof id !== 'string') {
      console.error('❌ DELETE: ID não fornecido ou tipo inválido');
      return NextResponse.json(
        { error: 'ID do cartão é obrigatório' },
        { status: 400 }
      );
    }

    const trimmedId = id.trim();
    console.log('🗑️ DELETE: ID após trim:', trimmedId, 'Comprimento:', trimmedId.length, 'Primeiro char:', trimmedId[0]);
    
    // Validar formato básico do CUID
    if (!trimmedId || trimmedId.length < 20 || !trimmedId.startsWith('c')) {
      console.error('❌ DELETE: ID do cartão com formato inválido:', {
        id: trimmedId,
        length: trimmedId.length,
        startsWithC: trimmedId.startsWith('c')
      });
      return NextResponse.json(
        { error: 'ID do cartão tem formato inválido' },
        { status: 400 }
      );
    }

    console.log('🗑️ DELETE: Tentando excluir cartão:', trimmedId, 'para usuário:', session.user.id);

    // Verificar se o cartão pertence ao usuário
    const existingCard = await prisma.creditCard.findFirst({
      where: {
        id: trimmedId,
        userId: session.user.id,
      },
      include: {
        transactions: {
          select: { id: true },
        },
      },
    });

    if (!existingCard) {
      console.log('❌ DELETE: Cartão não encontrado:', trimmedId, 'para usuário:', session.user.id);
      return NextResponse.json(
        { error: 'Cartão não encontrado' },
        { status: 404 }
      );
    }

    console.log('✅ DELETE: Cartão encontrado:', existingCard.name, 'Transações associadas:', existingCard.transactions.length);

    // Verificar se há transações associadas
    if (existingCard.transactions.length > 0) {
      console.log('⚠️ DELETE: Cartão tem transações associadas, removendo referências...');
      
      // Remover referências do cartão nas transações (não excluir as transações)
      await prisma.transaction.updateMany({
        where: { creditCardId: trimmedId },
        data: { creditCardId: null },
      });
      
      console.log('✅ DELETE: Referências removidas das transações');
    }

    // Excluir o cartão
    let deleteResult;
    try {
      deleteResult = await prisma.creditCard.delete({
        where: { id: trimmedId },
      });
      console.log('✅ DELETE: Cartão excluído com sucesso usando ID simples');
    } catch (deleteError) {
      console.error('❌ DELETE: Erro no delete com ID simples:', deleteError);
      
      // Se falhar, tentar com a chave composta userId + cardNumber
      if (existingCard.cardNumber) {
        console.log('🔄 DELETE: Tentando delete com chave composta...');
        try {
          deleteResult = await prisma.creditCard.delete({
            where: { 
              userId_cardNumber: {
                userId: session.user.id,
                cardNumber: existingCard.cardNumber
              }
            },
          });
          console.log('✅ DELETE: Cartão excluído com sucesso usando chave composta');
        } catch (compoundError) {
          console.error('❌ DELETE: Erro no delete com chave composta:', compoundError);
          throw deleteError; // Lançar o erro original
        }
      } else {
        throw deleteError; // Lançar o erro original
      }
    }

    console.log('✅ DELETE: Operação concluída com sucesso para cartão:', trimmedId);

    return NextResponse.json({ 
      success: true, 
      message: 'Cartão excluído com sucesso',
      transactionsUpdated: existingCard.transactions.length 
    });
  } catch (error) {
    console.error('❌ DELETE: Erro ao excluir cartão:', error);
    console.error('DELETE: Stack trace:', error instanceof Error ? error.stack : 'N/A');
    
    // Verificar se é erro de constraint do Prisma
    if (error instanceof Error && error.message.includes('Foreign key constraint')) {
      return NextResponse.json(
        { error: 'Não é possível excluir o cartão pois há dados relacionados' },
        { status: 409 }
      );
    }
    
    // Erros de conexão com banco de dados
    if (error instanceof Error && (error.message.includes('connection') || error.message.includes('timeout') || error.message.includes('ECONNRESET'))) {
      console.error('❌ DELETE: Erro de conexão com banco de dados:', error.message);
      return NextResponse.json(
        { error: 'Erro temporário de conexão. Tente novamente em alguns segundos.' },
        { status: 503 }
      );
    }

    return NextResponse.json(
      { error: 'Erro interno do servidor', details: error instanceof Error ? error.message : 'Erro desconhecido' },
      { status: 500 }
    );
  }
}
