import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const simulatedRouteSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório'),
  origin: z.string().min(1, 'Origem é obrigatória'),
  destination: z.string().min(1, 'Destino é obrigatório'),
  distance: z.number().positive('Distância deve ser positiva').optional(),
  estimatedTime: z.number().positive('Tempo estimado deve ser positivo').optional(),
  fuelCost: z.number().min(0, 'Custo de combustível não pode ser negativo').optional(),
  tollCost: z.number().min(0, 'Custo de pedágio não pode ser negativo').optional(),
  totalCost: z.number().min(0, 'Custo total não pode ser negativo').optional(),
  notes: z.string().optional(),
});

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const routes = await prisma.simulatedRoute.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(routes);
  } catch (error) {
    console.error('Erro ao buscar rotas simuladas:', error);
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
    const validatedData = simulatedRouteSchema.parse(body);

    const route = await prisma.simulatedRoute.create({
      data: {
        ...validatedData,
        userId: session.user.id,
      },
    });

    return NextResponse.json(route, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Dados inválidos', details: error.errors },
        { status: 400 }
      );
    }

    console.error('Erro ao criar rota simulada:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}