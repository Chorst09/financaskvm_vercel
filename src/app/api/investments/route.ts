import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/api-session';
import { z } from 'zod';

const investmentSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório'),
  type: z.string().min(1, 'Tipo é obrigatório'),
  initialAmount: z.number().positive('Valor inicial deve ser positivo'),
  currentAmount: z.number().positive('Valor atual deve ser positivo'),
  purchaseDate: z.string().transform((str) => new Date(str)),
});

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

    const investments = await prisma.investment.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(
      investments.map((inv) => ({
        ...inv,
        initialAmount: Number(inv.initialAmount || 0),
        currentAmount: Number(inv.currentAmount || 0),
      }))
    );
  } catch (error) {
    console.error('Erro ao buscar investimentos:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

    const body = await request.json();
    const validatedData = investmentSchema.parse(body);

    const investment = await prisma.investment.create({
      data: {
        userId: user.id,
        name: validatedData.name,
        type: validatedData.type,
        initialAmount: validatedData.initialAmount,
        currentAmount: validatedData.currentAmount,
        purchaseDate: validatedData.purchaseDate,
      },
    });

    return NextResponse.json(
      {
        ...investment,
        initialAmount: Number(investment.initialAmount || 0),
        currentAmount: Number(investment.currentAmount || 0),
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Dados inválidos', details: error.errors }, { status: 400 });
    }
    console.error('Erro ao criar investimento:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}
