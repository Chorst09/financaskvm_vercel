import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { parseDateRangeBoundary, toUtcNoonDate } from '@/lib/transaction-helpers';
import { getSessionUser } from '@/lib/api-session';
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
  status: z.enum(['pending', 'completed', 'cancelled', 'paid']).default('completed'),
});

class OwnershipError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'OwnershipError';
  }
}

export async function GET(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const categoryId = searchParams.get('categoryId');

    const where: any = { userId: user.id };

    if (startDate && endDate) {
      const parsedStartDate = parseDateRangeBoundary(startDate, 'start');
      const parsedEndDate = parseDateRangeBoundary(endDate, 'end');
      if (!parsedStartDate || !parsedEndDate) {
        return NextResponse.json({ error: 'Período inválido.' }, { status: 400 });
      }
      where.date = { gte: parsedStartDate, lte: parsedEndDate };
    }

    if (categoryId) {
      where.categoryId = categoryId;
    }

    const transactions = await prisma.transaction.findMany({
      where,
      orderBy: { date: 'desc' },
      include: {
        category: true,
        bankAccount: { select: { id: true, name: true, accountNumber: true } },
        creditCard: { select: { id: true, name: true, cardNumber: true } },
      },
    });

    return NextResponse.json(transactions);
  } catch (error: any) {
    console.error('Erro ao buscar transações:', error);
    return NextResponse.json(
      { error: 'Erro ao buscar transações', details: error?.message },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = transactionSchema.parse(body);
    const normalizedStatus = validatedData.status === 'paid' ? 'completed' : validatedData.status;

    // Resolver categoryId
    let finalCategoryId: string | undefined = validatedData.categoryId;
    if (finalCategoryId) {
      const category = await prisma.category.findFirst({
        where: { id: finalCategoryId, userId: user.id },
        select: { id: true },
      });

      if (!category) {
        throw new OwnershipError('Categoria não encontrada');
      }
    }

    if (!finalCategoryId && validatedData.categoryName) {
      const existing = await prisma.category.findFirst({
        where: { userId: user.id, name: validatedData.categoryName },
      });
      if (existing) {
        finalCategoryId = existing.id;
      } else {
        const created = await prisma.category.create({
          data: {
            userId: user.id,
            name: validatedData.categoryName,
            type: validatedData.type,
            color: '#3b82f6',
            icon: 'HelpCircle',
          },
        });
        finalCategoryId = created.id;
      }
    }

    if (validatedData.bankAccountId) {
      const account = await prisma.bankAccount.findFirst({
        where: { id: validatedData.bankAccountId, userId: user.id },
        select: { id: true },
      });

      if (!account) {
        throw new OwnershipError('Conta bancária não encontrada');
      }
    }

    if (validatedData.creditCardId) {
      const card = await prisma.creditCard.findFirst({
        where: { id: validatedData.creditCardId, userId: user.id },
        select: { id: true },
      });

      if (!card) {
        throw new OwnershipError('Cartão de crédito não encontrado');
      }
    }

    const signedAmount = validatedData.type === 'income'
      ? Math.abs(validatedData.amount)
      : -Math.abs(validatedData.amount);

    const transaction = await prisma.$transaction(async (tx) => {
      const created = await tx.transaction.create({
        data: {
          userId: user.id,
          description: validatedData.description,
          amount: signedAmount,
          type: validatedData.type,
          date: toUtcNoonDate(validatedData.date),
          status: normalizedStatus,
          categoryId: finalCategoryId || null,
          bankAccountId: validatedData.bankAccountId || null,
          creditCardId: validatedData.creditCardId || null,
        },
        include: {
          category: true,
          bankAccount: { select: { id: true, name: true, accountNumber: true } },
          creditCard: { select: { id: true, name: true, cardNumber: true } },
        },
      });

      if (validatedData.bankAccountId && normalizedStatus === 'completed') {
        const updatedAccount = await tx.bankAccount.updateMany({
          where: { id: validatedData.bankAccountId, userId: user.id },
          data: { balance: { increment: signedAmount } },
        });

        if (updatedAccount.count !== 1) {
          throw new OwnershipError('Conta bancária não encontrada');
        }
      }

      return created;
    });

    return NextResponse.json(transaction, { status: 201 });
  } catch (error) {
    if (error instanceof OwnershipError) {
      return NextResponse.json({ error: error.message }, { status: 404 });
    }
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Dados inválidos', details: error.errors }, { status: 400 });
    }
    const msg = error instanceof Error ? error.message : 'Erro desconhecido';
    console.error('Erro ao criar transação:', msg);
    return NextResponse.json({ error: 'Erro ao criar transação', details: msg }, { status: 500 });
  }
}
