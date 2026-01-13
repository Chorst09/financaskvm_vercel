import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const updateTravelEventSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório').optional(),
  destination: z.string().min(1, 'Destino é obrigatório').optional(),
  budget: z.number().positive('Orçamento deve ser positivo').optional(),
  spent: z.number().min(0, 'Gasto não pode ser negativo').optional(),
  startDate: z.string().transform((str) => new Date(str)).optional(),
  endDate: z.string().transform((str) => new Date(str)).optional(),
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
    const validatedData = updateTravelEventSchema.parse(body);

    // Verificar se o evento de viagem existe e pertence ao usuário
    const existingTravel = await prisma.travel.findFirst({
      where: {
        id: params.id,
        userId: session.user.id,
      },
    });

    if (!existingTravel) {
      return NextResponse.json(
        { error: 'Evento de viagem não encontrado' },
        { status: 404 }
      );
    }

    const updatedTravel = await prisma.travel.update({
      where: { id: params.id },
      data: validatedData,
    });

    return NextResponse.json(updatedTravel);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Dados inválidos', details: error.errors },
        { status: 400 }
      );
    }

    console.error('Erro ao atualizar evento de viagem:', error);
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

    // Verificar se o evento de viagem existe e pertence ao usuário
    const existingTravel = await prisma.travel.findFirst({
      where: {
        id: params.id,
        userId: session.user.id,
      },
    });

    if (!existingTravel) {
      return NextResponse.json(
        { error: 'Evento de viagem não encontrado' },
        { status: 404 }
      );
    }

    await prisma.travel.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Erro ao deletar evento de viagem:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}