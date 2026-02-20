import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { updateBankAccountBalance } from '@/lib/balance-calculator';
import { toUtcNoonDate } from '@/lib/transaction-helpers';
import { z } from 'zod';

const transactionUpdateSchema = z.object({
  description: z.string().min(1, 'Descrição é obrigatória').optional(),
  amount: z.number().positive('Valor deve ser positivo').optional(),
  type: z.enum(['income', 'expense']).optional(),
  date: z.string().datetime().optional(),
  categoryId: z.string().optional(),
  categoryName: z.string().optional(),
  bankAccountId: z.string().optional(),
  creditCardId: z.string().optional(),
  status: z.enum(['pending', 'completed', 'cancelled', 'paid']).optional(),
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

    const transaction = await prisma.transaction.findFirst({
      where: {
        id,
        userId: session.user.id,
      },
      include: {
        category: true,
        bankAccount: true,
        creditCard: true,
      },
    });

    if (!transaction) {
      return NextResponse.json(
        { error: 'Transação não encontrada' },
        { status: 404 }
      );
    }

    return NextResponse.json(transaction);
  } catch (error) {
    console.error('Erro ao buscar transação:', error);
    return NextResponse.json(
      { error: 'Erro ao buscar transação' },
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
    const body = await request.json();
    const validatedData = transactionUpdateSchema.parse(body);

    // Buscar a transação atual para comparar mudanças
    const existingTransaction = await prisma.transaction.findFirst({
      where: {
        id,
        userId: session.user.id,
      },
    });

    if (!existingTransaction) {
      return NextResponse.json(
        { error: 'Transação não encontrada' },
        { status: 404 }
      );
    }

    // Se categoryName foi fornecido mas categoryId não, criar/encontrar a categoria
    let finalCategoryId = validatedData.categoryId;
    
    if (!finalCategoryId && validatedData.categoryName) {
      // Tentar encontrar categoria existente com este nome
      let category = await prisma.category.findFirst({
        where: {
          userId: session.user.id,
          name: validatedData.categoryName,
        },
      });

      // Se não encontrou, criar uma nova categoria
      if (!category) {
        category = await prisma.category.create({
          data: {
            userId: session.user.id,
            name: validatedData.categoryName,
            type: validatedData.type || existingTransaction.type,
            color: '#3b82f6',
            icon: 'HelpCircle',
          },
        });
      }
      
      finalCategoryId = category.id;
    }

    // Validar que categoria, conta e cartão pertencem ao usuário (se fornecidos)
    if (finalCategoryId) {
      const category = await prisma.category.findFirst({
        where: {
          id: finalCategoryId,
          userId: session.user.id,
        },
      });

      if (!category) {
        return NextResponse.json(
          { error: 'Categoria não encontrada' },
          { status: 404 }
        );
      }
    }

    if (validatedData.bankAccountId) {
      const account = await prisma.bankAccount.findFirst({
        where: {
          id: validatedData.bankAccountId,
          userId: session.user.id,
        },
      });

      if (!account) {
        return NextResponse.json(
          { error: 'Conta bancária não encontrada' },
          { status: 404 }
        );
      }
    }

    if (validatedData.creditCardId) {
      const card = await prisma.creditCard.findFirst({
        where: {
          id: validatedData.creditCardId,
          userId: session.user.id,
        },
      });

      if (!card) {
        return NextResponse.json(
          { error: 'Cartão de crédito não encontrado' },
          { status: 404 }
        );
      }
    }

    // Preparar dados para atualização
    const normalizedStatus =
      validatedData.status === 'paid' ? 'completed' : validatedData.status;

    const updateData: any = {
      description: validatedData.description,
      amount: validatedData.amount,
      type: validatedData.type,
      status: normalizedStatus,
      categoryId: finalCategoryId,
      bankAccountId: validatedData.bankAccountId,
      creditCardId: validatedData.creditCardId,
    };
    
    if (validatedData.date) {
      updateData.date = toUtcNoonDate(validatedData.date);
    }

    // Remover campos undefined
    Object.keys(updateData).forEach(key => {
      if (updateData[key] === undefined) {
        delete updateData[key];
      }
    });

    const updatedTransaction = await prisma.transaction.update({
      where: { id },
      data: updateData,
      include: {
        category: true,
        bankAccount: true,
        creditCard: true,
      },
    });

    // Atualizar saldos das contas afetadas
    const accountsToUpdate = new Set<string>();
    
    // Conta anterior (se existia)
    if (existingTransaction.bankAccountId) {
      accountsToUpdate.add(existingTransaction.bankAccountId);
    }
    
    // Conta nova (se mudou)
    if (updatedTransaction.bankAccountId) {
      accountsToUpdate.add(updatedTransaction.bankAccountId);
    }

    // Atualizar saldos das contas afetadas
    for (const accountId of accountsToUpdate) {
      try {
        await updateBankAccountBalance(accountId, session.user.id);
        console.log(`✅ Saldo da conta ${accountId} atualizado após edição da transação`);
      } catch (error) {
        console.error('⚠️ Erro ao atualizar saldo da conta:', error);
      }
    }

    return NextResponse.json(updatedTransaction);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Dados inválidos', details: error.errors },
        { status: 400 }
      );
    }

    console.error('Erro ao atualizar transação:', error);
    return NextResponse.json(
      { error: 'Erro ao atualizar transação' },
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
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { id } = await params;

    // Buscar a transação antes de excluir para atualizar o saldo
    const existingTransaction = await prisma.transaction.findFirst({
      where: {
        id,
        userId: session.user.id,
      },
    });

    if (!existingTransaction) {
      return NextResponse.json(
        { error: 'Transação não encontrada' },
        { status: 404 }
      );
    }

    await prisma.transaction.delete({
      where: { id },
    });

    // Atualizar saldo da conta se a transação estava associada a uma
    if (existingTransaction.bankAccountId) {
      try {
        await updateBankAccountBalance(existingTransaction.bankAccountId, session.user.id);
        console.log(`✅ Saldo da conta ${existingTransaction.bankAccountId} atualizado após exclusão da transação`);
      } catch (error) {
        console.error('⚠️ Erro ao atualizar saldo da conta:', error);
      }
    }

    return NextResponse.json({ 
      success: true, 
      message: 'Transação excluída com sucesso' 
    });
  } catch (error) {
    console.error('Erro ao excluir transação:', error);
    return NextResponse.json(
      { error: 'Erro ao excluir transação' },
      { status: 500 }
    );
  }
}
