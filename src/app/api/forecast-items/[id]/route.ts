import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const forecastItemSchema = z.object({
  description: z.string().min(1),
  amount: z.number(),
  type: z.enum(['income', 'expense']),
  category: z.string().min(1),
  date: z.string(),
  dueDate: z.string().optional(),
  creditCardId: z.string().optional(),
  explicitBankName: z.string().optional(),
  bankAccountId: z.string().optional(),
  isFixed: z.boolean().optional(),
  installmentId: z.string().optional(),
  currentInstallment: z.number().optional(),
  totalInstallments: z.number().optional(),
});

// PUT - Atualizar previsão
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
    const validatedData = forecastItemSchema.parse(body);

    // Verificar se a previsão pertence ao usuário
    const existingItem = await prisma.forecastItem.findFirst({
      where: { id: params.id, userId: session.user.id },
    });

    if (!existingItem) {
      return NextResponse.json({ error: 'Previsão não encontrada' }, { status: 404 });
    }

    const updatedItem = await prisma.forecastItem.update({
      where: { id: params.id },
      data: {
        ...validatedData,
        date: new Date(validatedData.date),
        dueDate: validatedData.dueDate ? new Date(validatedData.dueDate) : null,
      },
    });

    return NextResponse.json(updatedItem);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Dados inválidos', details: error.errors }, { status: 400 });
    }
    console.error('Erro ao atualizar previsão:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}

// DELETE - Excluir previsão
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const deleteAllRelated = searchParams.get('deleteAllRelated') === 'true';

    // Verificar se a previsão pertence ao usuário
    const existingItem = await prisma.forecastItem.findFirst({
      where: { id: params.id, userId: session.user.id },
    });

    if (!existingItem) {
      return NextResponse.json({ error: 'Previsão não encontrada' }, { status: 404 });
    }

    if (deleteAllRelated && existingItem.installmentId) {
      // Excluir esta e todas as parcelas futuras
      await prisma.forecastItem.deleteMany({
        where: {
          userId: session.user.id,
          installmentId: existingItem.installmentId,
          currentInstallment: {
            gte: existingItem.currentInstallment || 1,
          },
        },
      });
    } else {
      // Excluir apenas esta previsão
      await prisma.forecastItem.delete({
        where: { id: params.id },
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Erro ao excluir previsão:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}