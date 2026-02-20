import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { updateBankAccountBalance } from '@/lib/balance-calculator';
import { toUtcNoonDate } from '@/lib/transaction-helpers';
import { z } from 'zod';

const bulkTransactionSchema = z.object({
  transactions: z.array(z.object({
    description: z.string().min(1, 'Descrição é obrigatória'),
    amount: z.number(),
    type: z.enum(['income', 'expense']),
    date: z.string().datetime(),
    categoryId: z.string().optional(),
    bankAccountId: z.string().optional(),
    creditCardId: z.string().optional(),
    status: z.enum(['pending', 'completed', 'cancelled', 'paid']).default('completed'),
  })),
});

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = bulkTransactionSchema.parse(body);

    const results = {
      success: 0,
      failed: 0,
      errors: [] as string[],
      createdTransactions: [] as any[],
    };

    // Processar cada transação
    for (let i = 0; i < validatedData.transactions.length; i++) {
      const transactionData = validatedData.transactions[i];
      
      try {
        // Validar que categoria, conta e cartão pertencem ao usuário
        if (transactionData.categoryId) {
          const category = await prisma.category.findFirst({
            where: {
              id: transactionData.categoryId,
              userId: session.user.id,
            },
          });

          if (!category) {
            results.failed++;
            results.errors.push(`Transação ${i + 1}: Categoria não encontrada`);
            continue;
          }
        }

        if (transactionData.bankAccountId) {
          const account = await prisma.bankAccount.findFirst({
            where: {
              id: transactionData.bankAccountId,
              userId: session.user.id,
            },
          });

          if (!account) {
            results.failed++;
            results.errors.push(`Transação ${i + 1}: Conta bancária não encontrada`);
            continue;
          }
        }

        if (transactionData.creditCardId) {
          const card = await prisma.creditCard.findFirst({
            where: {
              id: transactionData.creditCardId,
              userId: session.user.id,
            },
          });

          if (!card) {
            results.failed++;
            results.errors.push(`Transação ${i + 1}: Cartão de crédito não encontrado`);
            continue;
          }
        }

        // Criar a transação
        const normalizedStatus =
          transactionData.status === 'paid' ? 'completed' : transactionData.status;

        const transaction = await prisma.transaction.create({
          data: {
            userId: session.user.id,
            ...transactionData,
            status: normalizedStatus,
            date: toUtcNoonDate(transactionData.date),
          },
          include: {
            category: true,
            bankAccount: true,
            creditCard: true,
          },
        });

        results.success++;
        results.createdTransactions.push(transaction);

      } catch (error) {
        results.failed++;
        results.errors.push(`Transação ${i + 1}: ${error instanceof Error ? error.message : 'Erro desconhecido'}`);
      }
    }

    // Atualizar saldos das contas afetadas
    const affectedAccounts = new Set<string>();
    results.createdTransactions.forEach(transaction => {
      if (transaction.bankAccountId && transaction.status === 'completed') {
        affectedAccounts.add(transaction.bankAccountId);
      }
    });

    for (const accountId of affectedAccounts) {
      try {
        await updateBankAccountBalance(accountId, session.user.id);
        console.log(`✅ Saldo da conta ${accountId} atualizado após importação em lote`);
      } catch (error) {
        console.error('⚠️ Erro ao atualizar saldo da conta:', error);
      }
    }

    return NextResponse.json({
      message: 'Importação em lote concluída',
      results: {
        total: validatedData.transactions.length,
        success: results.success,
        failed: results.failed,
        errors: results.errors,
      },
      transactions: results.createdTransactions,
    }, { status: 201 });

  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Dados inválidos', details: error.errors },
        { status: 400 }
      );
    }

    console.error('Erro na importação em lote:', error);
    return NextResponse.json(
      { error: 'Erro na importação em lote' },
      { status: 500 }
    );
  }
}
