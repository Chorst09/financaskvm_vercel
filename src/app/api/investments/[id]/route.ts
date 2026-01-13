import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const updateInvestmentSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório').optional(),
  type: z.string().min(1, 'Tipo é obrigatório').optional(),
  initialAmount: z.number().positive('Valor inicial deve ser positivo').optional(),
  currentAmount: z.number().positive('Valor atual deve ser positivo').optional(),
  purchaseDate: z.string().transform((str) => new Date(str)).optional(),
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
    const validatedData = updateInvestmentSchema.parse(body);

    // Verificar se o investimento existe e pertence ao usuário
    const existingInvestment = await prisma.investment.findFirst({
      where: {
        id: params.id,
        userId: session.user.id,
      },
    });

    if (!existingInvestment) {
      return NextResponse.json(
        { error: 'Investimento não encontrado' },
        { status: 404 }
      );
    }

    const updatedInvestment = await prisma.investment.update({
      where: { id: params.id },
      data: validatedData,
    });

    return NextResponse.json(updatedInvestment);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Dados inválidos', details: error.errors },
        { status: 400 }
      );
    }

    console.error('Erro ao atualizar investimento:', error);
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

    // Verificar se o investimento existe e pertence ao usuário
    const existingInvestment = await prisma.investment.findFirst({
      where: {
        id: params.id,
        userId: session.user.id,
      },
    });

    if (!existingInvestment) {
      return NextResponse.json(
        { error: 'Investimento não encontrado' },
        { status: 404 }
      );
    }

    await prisma.investment.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Erro ao deletar investimento:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}