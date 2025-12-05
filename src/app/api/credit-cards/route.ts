import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const creditCardSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório'),
  cardNumber: z.string().min(1, 'Bandeira é obrigatória'),
  limit: z.number().nonnegative('Limite deve ser positivo').optional(),
  dueDay: z.number().min(1).max(31),
  closingDay: z.number().min(1).max(31),
  logoKey: z.string().optional(),
  photoUrl: z.string().optional(),
});

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const cards = await prisma.creditCard.findMany({
      where: { userId: session.user.id },
      include: {
        transactions: {
          select: { id: true },
        },
      },
    });

    return NextResponse.json(cards);
  } catch (error) {
    console.error('Erro ao buscar cartões:', error);
    return NextResponse.json(
      { error: 'Erro ao buscar cartões' },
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
    const validatedData = creditCardSchema.parse(body);

    // Verificar se já existe cartão com este número
    const existingCard = await prisma.creditCard.findFirst({
      where: {
        userId: session.user.id,
        cardNumber: validatedData.cardNumber,
      },
    });

    if (existingCard) {
      return NextResponse.json(
        { error: 'Já existe um cartão com este número' },
        { status: 400 }
      );
    }

    const card = await prisma.creditCard.create({
      data: {
        userId: session.user.id,
        name: validatedData.name,
        cardNumber: validatedData.cardNumber,
        limit: validatedData.limit || 0,
        dueDay: validatedData.dueDay,
        closingDay: validatedData.closingDay,
        logoKey: validatedData.logoKey,
        photoUrl: validatedData.photoUrl,
      },
    });

    return NextResponse.json(card, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Dados inválidos', details: error.errors },
        { status: 400 }
      );
    }

    console.error('Erro ao criar cartão:', error);
    return NextResponse.json(
      { error: 'Erro ao criar cartão' },
      { status: 500 }
    );
  }
}
