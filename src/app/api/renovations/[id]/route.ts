import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const renovationUpdateSchema = z.object({
  name: z.string().min(1).optional(),
  description: z.string().optional(),
  budget: z.number().positive().optional(),
  spent: z.number().min(0).optional(),
  status: z.enum(['planning', 'in_progress', 'completed']).optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
});

// GET - Buscar reforma específica
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const renovation = await prisma.renovation.findFirst({
      where: {
        id: params.id,
        userId: session.user.id,
      },
    });

    if (!renovation) {
      return NextResponse.json({ error: 'Reforma não encontrada' }, { status: 404 });
    }

    return NextResponse.json(renovation);
  } catch (error) {
    console.error('Erro ao buscar reforma:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}

// PUT - Atualizar reforma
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
    const validatedData = renovationUpdateSchema.parse(body);

    // Verificar se a reforma existe e pertence ao usuário
    const existingRenovation = await prisma.renovation.findFirst({
      where: {
        id: params.id,
        userId: session.user.id,
      },
    });

    if (!existingRenovation) {
      return NextResponse.json({ error: 'Reforma não encontrada' }, { status: 404 });
    }

    const updateData: any = { ...validatedData };
    
    if (validatedData.startDate) {
      updateData.startDate = new Date(validatedData.startDate);
    }

    if (validatedData.endDate) {
      updateData.endDate = new Date(validatedData.endDate);
    }

    const renovation = await prisma.renovation.update({
      where: { id: params.id },
      data: updateData,
    });

    return NextResponse.json(renovation);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Dados inválidos', details: error.errors }, { status: 400 });
    }
    console.error('Erro ao atualizar reforma:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}

// DELETE - Deletar reforma
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    // Verificar se a reforma existe e pertence ao usuário
    const existingRenovation = await prisma.renovation.findFirst({
      where: {
        id: params.id,
        userId: session.user.id,
      },
    });

    if (!existingRenovation) {
      return NextResponse.json({ error: 'Reforma não encontrada' }, { status: 404 });
    }

    await prisma.renovation.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Erro ao deletar reforma:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}