import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const renovationSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  budget: z.number().positive(),
  spent: z.number().min(0).optional().default(0),
  status: z.enum(['planning', 'in_progress', 'completed']).optional().default('planning'),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
});

// GET - Listar reformas
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');

    const where: any = { userId: session.user.id };
    if (status) {
      where.status = status;
    }

    const renovations = await prisma.renovation.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(renovations);
  } catch (error) {
    console.error('Erro ao buscar reformas:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}

// POST - Criar reforma
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = renovationSchema.parse(body);

    const renovationData: any = {
      ...validatedData,
      userId: session.user.id,
    };

    if (validatedData.startDate) {
      renovationData.startDate = new Date(validatedData.startDate);
    }

    if (validatedData.endDate) {
      renovationData.endDate = new Date(validatedData.endDate);
    }

    const renovation = await prisma.renovation.create({
      data: renovationData,
    });

    return NextResponse.json(renovation, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Dados inválidos', details: error.errors }, { status: 400 });
    }
    console.error('Erro ao criar reforma:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}