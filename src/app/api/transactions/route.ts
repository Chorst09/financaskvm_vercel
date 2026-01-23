import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { updateBankAccountBalance } from '@/lib/balance-calculator';
import { z } from 'zod';

const transactionSchema = z.object({
  description: z.string().min(1, 'Descrição é obrigatória'),
  amount: z.number().positive('Valor deve ser positivo'),
  type: z.enum(['income', 'expense']),
  date: z.string().datetime(),
  categoryId: z.string().optional(),
  categoryName: z.string().optional(),
  bankAccountId: z.string().optional(),
  creditCardId: z.string().optional(),
  status: z.enum(['pending', 'completed', 'cancelled']).default('completed'),
});

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const categoryId = searchParams.get('categoryId');

    const where: any = { userId: session.user.id };

    if (startDate && endDate) {
      where.date = {
        gte: new Date(startDate),
        lte: new Date(endDate),
      };
    }

    if (categoryId) {
      where.categoryId = categoryId;
    }

    const transactions = await prisma.transaction.findMany({
      where,
      include: {
        category: true,
        bankAccount: {
          select: {
            id: true,
            name: true,
            accountNumber: true,
          }
        },
        creditCard: {
          select: {
            id: true,
            name: true,
            cardNumber: true,
          }
        },
      },
      orderBy: { date: 'desc' },
    });

    return NextResponse.json(transactions);
  } catch (error: any) {
    console.error('Erro ao buscar transações:', error);
    console.error('Stack:', error.stack);
    return NextResponse.json(
      { error: 'Erro ao buscar transações', details: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = transactionSchema.parse(body);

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
            type: validatedData.type,
            color: '#3b82f6',
            icon: 'HelpCircle',
          },
        });
      }
      
      finalCategoryId = category.id;
    }

    // Validar que categoria, conta e cartão pertencem ao usuário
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

    const transaction = await prisma.transaction.create({
      data: {
        userId: session.user.id,
        description: validatedData.description,
        amount: validatedData.amount,
        type: validatedData.type,
        date: new Date(validatedData.date),
        status: validatedData.status,
        categoryId: finalCategoryId,
        bankAccountId: validatedData.bankAccountId,
        creditCardId: validatedData.creditCardId,
      },
      include: {
        category: true,
        bankAccount: true,
        creditCard: true,
      },
    });

    // Atualizar saldo da conta bancária se a transação estiver associada a uma
    if (validatedData.bankAccountId && validatedData.status === 'completed') {
      try {
        await updateBankAccountBalance(validatedData.bankAccountId, session.user.id);
        console.log(`✅ Saldo da conta ${validatedData.bankAccountId} atualizado automaticamente`);
      } catch (error) {
        console.error('⚠️ Erro ao atualizar saldo da conta:', error);
        // Não falhar a criação da transação por causa do erro de saldo
      }
    }

    return NextResponse.json(transaction, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Dados inválidos', details: error.errors },
        { status: 400 }
      );
    }

    console.error('Erro ao criar transação:', error);
    return NextResponse.json(
      { error: 'Erro ao criar transação' },
      { status: 500 }
    );
  }
}
