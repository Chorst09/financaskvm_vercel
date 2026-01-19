import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { updateBankAccountBalance } from '@/lib/balance-calculator';
import { getEffectiveFamilyIdWithSharedAccess } from '@/lib/shared-access-helper';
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
    const viewAsUserId = searchParams.get('viewAsUserId');

    // Obter familyId efetivo considerando acesso compartilhado
    const { familyId, access, isSharedAccess } = await getEffectiveFamilyIdWithSharedAccess(
      session.user.id, 
      viewAsUserId
    );

    if (!access.allowed) {
      return NextResponse.json(
        { error: 'Você não tem permissão para visualizar estas transações' },
        { status: 403 }
      );
    }

    console.log(`🔍 [GET Transactions] User: ${session.user.id}, ViewAs: ${viewAsUserId}, Family: ${familyId}, Shared: ${isSharedAccess}`);

    const where: any = { familyId };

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
        bankAccount: true,
        creditCard: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true
          }
        }
      },
      orderBy: { date: 'desc' },
    });

    return NextResponse.json(transactions);
  } catch (error) {
    console.error('Erro ao buscar transações:', error);
    return NextResponse.json(
      { error: 'Erro ao buscar transações' },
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
    const { familyId: requestedFamilyId, viewAsUserId, ...transactionData } = body;
    const validatedData = transactionSchema.parse(transactionData);

    // Obter familyId efetivo considerando acesso compartilhado
    const { familyId, access, isSharedAccess } = await getEffectiveFamilyIdWithSharedAccess(
      session.user.id, 
      viewAsUserId
    );

    // Verificar se pode editar
    if (!access.canEdit) {
      return NextResponse.json(
        { error: 'Você não tem permissão para criar transações' },
        { status: 403 }
      );
    }

    console.log(`💰 [POST Transaction] User: ${session.user.id}, ViewAs: ${viewAsUserId}, Family: ${familyId}, Shared: ${isSharedAccess}`);

    // Se categoryName foi fornecido mas categoryId não, criar/encontrar a categoria
    let finalCategoryId = validatedData.categoryId;
    
    if (!finalCategoryId && validatedData.categoryName) {
      // Tentar encontrar categoria existente com este nome na família
      let category = await prisma.category.findFirst({
        where: {
          familyId,
          name: validatedData.categoryName,
        },
      });

      // Se não encontrou, criar uma nova categoria
      if (!category) {
        category = await prisma.category.create({
          data: {
            userId: session.user.id,
            familyId,
            name: validatedData.categoryName,
            type: validatedData.type,
            color: '#3b82f6',
            icon: 'HelpCircle',
          },
        });
      }
      
      finalCategoryId = category.id;
    }

    // Validar que categoria, conta e cartão pertencem à família
    if (finalCategoryId) {
      const category = await prisma.category.findFirst({
        where: {
          id: finalCategoryId,
          familyId,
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
          familyId,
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
          familyId,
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
        userId: session.user.id, // Quem criou (auditoria)
        familyId, // Pertence à família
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
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true
          }
        }
      },
    });

    // Atualizar saldo da conta bancária se a transação estiver associada a uma
    if (validatedData.bankAccountId && validatedData.status === 'completed') {
      try {
        console.log(`🔄 Iniciando atualização de saldo para conta ${validatedData.bankAccountId}`);
        const newBalance = await updateBankAccountBalance(validatedData.bankAccountId, familyId);
        console.log(`✅ Saldo da conta ${validatedData.bankAccountId} atualizado para R$ ${newBalance}`);
      } catch (error) {
        console.error('⚠️ Erro ao atualizar saldo da conta:', error);
        console.error('Stack trace:', error instanceof Error ? error.stack : 'N/A');
        // Não falhar a criação da transação por causa do erro de saldo
      }
    } else {
      console.log(`ℹ️ Saldo não atualizado - bankAccountId: ${validatedData.bankAccountId}, status: ${validatedData.status}`);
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
