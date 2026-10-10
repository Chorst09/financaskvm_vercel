import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/api-session';
import { z } from 'zod';

const creditCardSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório'),
  cardNumber: z.string().min(1, 'Bandeira é obrigatória'),
  limit: z.number().nonnegative('Limite deve ser positivo').optional(),
  dueDay: z.number().min(1).max(31),
  closingDay: z.number().min(1).max(31).optional(),
  logoKey: z.string().optional(),
  photoUrl: z.string().optional(),
});

function transformCard(card: any) {
  return {
    id: card.id,
    userId: card.userId,
    name: card.name,
    bankName: card.name,
    cardNumber: card.cardNumber,
    cardFlag: card.cardNumber,
    limit: Number(card.limit || 0),
    creditLimit: Number(card.limit || 0),
    currentBalance: Number(card.currentBalance || 0),
    dueDay: Number(card.dueDay || 1),
    dueDateDay: Number(card.dueDay || 1),
    closingDay: Number(card.closingDay || card.dueDay || 1),
    logoKey: card.logoKey ?? null,
    photoUrl: card.photoUrl ?? null,
    createdAt: card.createdAt,
    updatedAt: card.updatedAt,
    familyId: card.familyId ?? null,
    transactionsCount: card._count?.transactions ?? 0,
  };
}

export async function GET(request: NextRequest) {
  try {
    const user = await getSessionUser();

    if (!user) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const cards = await prisma.creditCard.findMany({
      where: { userId: user.id },
      include: { _count: { select: { transactions: true } } },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(cards.map(transformCard));
  } catch (error) {
    console.error('Erro ao buscar cartões:', error);
    return NextResponse.json(
      { error: 'Erro ao buscar cartões', details: error instanceof Error ? error.message : 'Erro desconhecido' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getSessionUser();

    if (!user) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = creditCardSchema.parse(body);

    const card = await prisma.creditCard.create({
      data: {
        userId: user.id,
        name: validatedData.name,
        cardNumber: validatedData.cardNumber,
        limit: validatedData.limit || 0,
        currentBalance: 0,
        dueDay: validatedData.dueDay,
        closingDay: validatedData.closingDay || validatedData.dueDay,
        logoKey: validatedData.logoKey || null,
        photoUrl: validatedData.photoUrl || null,
      },
      include: { _count: { select: { transactions: true } } },
    });

    return NextResponse.json(transformCard(card), { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Dados inválidos', details: error.errors },
        { status: 400 }
      );
    }

    console.error('Erro ao criar cartão:', error);
    return NextResponse.json(
      { error: 'Erro ao criar cartão', details: error instanceof Error ? error.message : 'Erro desconhecido' },
      { status: 500 }
    );
  }
}
