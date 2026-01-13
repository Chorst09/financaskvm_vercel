import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const updateSimulatedRouteSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório').optional(),
  origin: z.string().min(1, 'Origem é obrigatória').optional(),
  destination: z.string().min(1, 'Destino é obrigatório').optional(),
  distance: z.number().positive('Distância deve ser positiva').optional(),
  estimatedTime: z.number().positive('Tempo estimado deve ser positivo').optional(),
  fuelCost: z.number().min(0, 'Custo de combustível não pode ser negativo').optional(),
  tollCost: z.number().min(0, 'Custo de pedágio não pode ser negativo').optional(),
  totalCost: z.number().min(0, 'Custo total não pode ser negativo').optional(),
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
    const validatedData = updateSimulatedRouteSchema.parse(body);

    // Verificar se a rota existe e pertence ao usuário
    const existingRoute = await prisma.simulatedRoute.findFirst({
      where: {
        id: params.id,
        userId: session.user.id,
      },
    });

    if (!existingRoute) {
      return NextResponse.json(
        { error: 'Rota simulada não encontrada' },
        { status: 404 }
      );
    }

    const updatedRoute = await prisma.simulatedRoute.update({
      where: { id: params.id },
      data: validatedData,
    });

    return NextResponse.json(updatedRoute);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Dados inválidos', details: error.errors },
        { status: 400 }
      );
    }

    console.error('Erro ao atualizar rota simulada:', error);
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

    // Verificar se a rota existe e pertence ao usuário
    const existingRoute = await prisma.simulatedRoute.findFirst({
      where: {
        id: params.id,
        userId: session.user.id,
      },
    });

    if (!existingRoute) {
      return NextResponse.json(
        { error: 'Rota simulada não encontrada' },
        { status: 404 }
      );
    }

    await prisma.simulatedRoute.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Erro ao deletar rota simulada:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}