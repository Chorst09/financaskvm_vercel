import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { parseDateRangeBoundary, toUtcNoonDate } from '@/lib/transaction-helpers';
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
      const parsedStartDate = parseDateRangeBoundary(startDate, 'start');
      const parsedEndDate = parseDateRangeBoundary(endDate, 'end');

      if (!parsedStartDate || !parsedEndDate) {
        return NextResponse.json(
          { error: 'Período inválido. Use datas válidas.' },
          { status: 400 }
        );
      }

      where.date = {
        gte: parsedStartDate,
        lte: parsedEndDate,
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

    // Validar que o usuário ainda existe
    const user = await prisma.user.findUnique({
      where: { id: session.user.id }
    });

    if (!user) {
      return NextResponse.json({ error: 'Usuário não encontrado' }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = transactionSchema.parse(body);

    const normalizedStatus = validatedData.status === 'paid' ? 'completed' : validatedData.status;

    // USAR TRANSAÇÃO PARA GARANTIR ATOMICIDADE
    const transaction = await prisma.$transaction(async (tx) => {
      // Se categoryName foi fornecido mas categoryId não, criar/encontrar a categoria
      let finalCategoryId = validatedData.categoryId;
      
      if (!finalCategoryId && validatedData.categoryName) {
        // Tentar encontrar categoria existente com este nome
        let category = await tx.category.findFirst({
          where: {
            userId: session.user.id,
            name: validatedData.categoryName,
          },
        });

        // Se não encontrou, criar uma nova categoria
        if (!category) {
          category = await tx.category.create({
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
        const category = await tx.category.findFirst({
          where: {
            id: finalCategoryId,
            userId: session.user.id,
          },
        });

        if (!category) {
          throw new Error('Categoria não encontrada');
        }
      }

      if (validatedData.bankAccountId) {
        const account = await tx.bankAccount.findFirst({
          where: {
            id: validatedData.bankAccountId,
            userId: session.user.id,
          },
        });

        if (!account) {
          throw new Error('Conta bancária não encontrada');
        }
      }

      if (validatedData.creditCardId) {
        const card = await tx.creditCard.findFirst({
          where: {
            id: validatedData.creditCardId,
            userId: session.user.id,
          },
        });

        if (!card) {
          throw new Error('Cartão de crédito não encontrado');
        }
      }

      // Criar transação
      const newTransaction = await tx.transaction.create({
        data: {
          userId: session.user.id,
          description: validatedData.description,
          amount: validatedData.type === 'income' ? validatedData.amount : -validatedData.amount,
          type: validatedData.type,
          date: toUtcNoonDate(validatedData.date),
          status: normalizedStatus,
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
      if (validatedData.bankAccountId && normalizedStatus === 'completed') {
        const amountChange = validatedData.type === 'income' ? validatedData.amount : -validatedData.amount;
        
        await tx.bankAccount.update({
          where: { id: validatedData.bankAccountId },
          data: {
            balance: {
              increment: amountChange
            }
          }
        });

        console.log(`✅ Saldo da conta ${validatedData.bankAccountId} atualizado: ${amountChange > 0 ? '+' : ''}${amountChange}`);
      }

      return newTransaction;
    });

    return NextResponse.json(transaction, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Dados inválidos', details: error.errors },
        { status: 400 }
      );
    }

    const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
    
    console.error('Erro ao criar transação:', errorMessage);
    return NextResponse.json(
      { error: 'Erro ao criar transação', details: errorMessage },
      { status: 500 }
    );
  }
}
