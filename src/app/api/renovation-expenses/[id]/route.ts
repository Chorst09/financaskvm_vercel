import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const updateRenovationExpenseSchema = z.object({
  renovationId: z.string().min(1, 'ID da renovação é obrigatório').optional(),
  description: z.string().min(1, 'Descrição é obrigatória').optional(),
  amount: z.number().positive('Valor deve ser positivo').optional(),
  category: z.string().optional(),
  date: z.string().transform((str) => new Date(str)).optional(),
  supplier: z.string().optional(),
  notes: z.string().optional(),
});

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = updateRenovationExpenseSchema.parse(body);

    // Verificar se a despesa existe e pertence ao usuário
    const existingExpense = await prisma.renovationExpense.findFirst({
      where: {
        id: params.id,
        userId: session.user.id,
      },
    });

    if (!existingExpense) {
      return NextResponse.json(
        { error: 'Despesa de renovação não encontrada' },
        { status: 404 }
      );
    }

    // Se renovationId foi fornecido, verificar se a renovação existe e pertence ao usuário
    if (validatedData.renovationId) {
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
    }

    const updatedExpense = await prisma.renovationExpense.update({
      where: { id: params.id },
      data: validatedData,
      include: {
        renovation: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    return NextResponse.json(updatedExpense);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Dados inválidos', details: error.errors },
        { status: 400 }
      );
    }

    console.error('Erro ao atualizar despesa de renovação:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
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

    // Verificar se a despesa existe e pertence ao usuário
    const existingExpense = await prisma.renovationExpense.findFirst({
      where: {
        id: params.id,
        userId: session.user.id,
      },
    });

    if (!existingExpense) {
      return NextResponse.json(
        { error: 'Despesa de renovação não encontrada' },
        { status: 404 }
      );
    }

    await prisma.renovationExpense.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Erro ao deletar despesa de renovação:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}