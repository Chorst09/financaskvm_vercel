import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const financialGoalStatusSchema = z.enum(['active', 'paused', 'achieved', 'cancelled']);

const financialGoalUpdateSchema = z.object({
  name: z.string().min(1).optional(),
  description: z.string().max(500).optional(),
  targetAmount: z.number().positive().optional(),
  startDate: z.string().datetime().optional(),
  deadline: z.string().datetime().optional(),
  category: z.string().optional(),
  priority: z.number().int().min(1).max(5).optional(),
  status: financialGoalStatusSchema.optional(),
});

// GET - Buscar meta específica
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

    const financialGoal = await prisma.financialGoal.findFirst({
      where: {
        id,
        userId: session.user.id,
      },
    });

    if (!financialGoal) {
      return NextResponse.json({ error: 'Meta não encontrada' }, { status: 404 });
    }

    return NextResponse.json(financialGoal);
  } catch (error) {
    console.error('Erro ao buscar meta:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}

// PUT - Atualizar meta
export async function PUT(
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
    const validatedData = financialGoalUpdateSchema.parse(body);

    // Verificar se a meta existe e pertence ao usuário
    const existingGoal = await prisma.financialGoal.findFirst({
      where: {
        id,
        userId: session.user.id,
      },
    });

    if (!existingGoal) {
      return NextResponse.json({ error: 'Meta não encontrada' }, { status: 404 });
    }

    const updateData: any = { ...validatedData };
    if (validatedData.startDate) {
      updateData.startDate = new Date(validatedData.startDate);
    }
    if (validatedData.deadline) {
      updateData.deadline = new Date(validatedData.deadline);
    }

    const financialGoal = await prisma.financialGoal.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json(financialGoal);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Dados inválidos', details: error.errors }, { status: 400 });
    }
    console.error('Erro ao atualizar meta:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}

// DELETE - Deletar meta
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

    // Verificar se a meta existe e pertence ao usuário
    const existingGoal = await prisma.financialGoal.findFirst({
      where: {
        id,
        userId: session.user.id,
      },
    });

    if (!existingGoal) {
      return NextResponse.json({ error: 'Meta não encontrada' }, { status: 404 });
    }

    await prisma.financialGoal.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Erro ao deletar meta:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}
