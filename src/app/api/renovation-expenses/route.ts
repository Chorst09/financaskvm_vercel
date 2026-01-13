import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const renovationExpenseSchema = z.object({
  renovationId: z.string().min(1, 'ID da renovação é obrigatório'),
  description: z.string().min(1, 'Descrição é obrigatória'),
  amount: z.number().positive('Valor deve ser positivo'),
  category: z.string().optional(),
  date: z.string().transform((str) => new Date(str)),
  supplier: z.string().optional(),
  notes: z.string().optional(),
});

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const renovationId = searchParams.get('renovationId');

    const where: any = { userId: session.user.id };
    if (renovationId) {
      where.renovationId = renovationId;
    }

    const expenses = await prisma.renovationExpense.findMany({
      where,
      include: {
        renovation: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(expenses);
  } catch (error) {
    console.error('Erro ao buscar despesas de renovação:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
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
    const validatedData = renovationExpenseSchema.parse(body);

    // Verificar se a renovação existe e pertence ao usuário
    const renovation = await prisma.renovation.findFirst({
      where: {
        id: validatedData.renovationId,
        userId: session.user.id,
      },
    });

    if (!renovation) {
      return NextResponse.json(
        { error: 'Renovação não encontrada' },
        { status: 404 }
      );
    }

    const expense = await prisma.renovationExpense.create({
      data: {
        ...validatedData,
        userId: session.user.id,
      },
      include: {
        renovation: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    return NextResponse.json(expense, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Dados inválidos', details: error.errors },
        { status: 400 }
      );
    }

    console.error('Erro ao criar despesa de renovação:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}