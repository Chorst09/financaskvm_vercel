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

// GET - Listar previsões
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    const where: any = { userId: session.user.id };

    if (startDate && endDate) {
      where.date = {
        gte: new Date(startDate),
        lte: new Date(endDate),
      };
    }

    const forecastItems = await prisma.forecastItem.findMany({
      where,
      orderBy: { date: 'desc' },
    });

    return NextResponse.json(forecastItems);
  } catch (error) {
    console.error('Erro ao buscar previsões:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}

// POST - Criar previsão
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = forecastItemSchema.parse(body);

    const forecastItem = await prisma.forecastItem.create({
      data: {
        ...validatedData,
        userId: session.user.id,
        date: new Date(validatedData.date),
        dueDate: validatedData.dueDate ? new Date(validatedData.dueDate) : null,
      },
    });

    return NextResponse.json(forecastItem, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Dados inválidos', details: error.errors }, { status: 400 });
    }
    console.error('Erro ao criar previsão:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}