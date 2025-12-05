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
    console.log('📥 Dados recebidos:', JSON.stringify(body, null, 2));
    
    const validatedData = creditCardSchema.parse(body);
    console.log('✅ Dados validados:', JSON.stringify(validatedData, null, 2));

    // Verificar se já existe cartão com este número
    const existingCard = await prisma.creditCard.findFirst({
      where: {
        userId: session.user.id,
        cardNumber: validatedData.cardNumber,
      },
    });

    if (existingCard) {
      console.log('⚠️ Cartão já existe:', existingCard.id);
      return NextResponse.json(
        { error: 'Já existe um cartão com este número' },
        { status: 400 }
      );
    }

    const cardData = {
      userId: session.user.id,
      name: validatedData.name,
      cardNumber: validatedData.cardNumber,
      limit: validatedData.limit || 0,
      dueDay: validatedData.dueDay,
      closingDay: validatedData.closingDay,
      logoKey: validatedData.logoKey || null,
      photoUrl: validatedData.photoUrl || null,
    };
    
    console.log('💾 Criando cartão com dados:', JSON.stringify(cardData, null, 2));

    const card = await prisma.creditCard.create({
      data: cardData,
    });

    console.log('✅ Cartão criado com sucesso:', card.id);
    return NextResponse.json(card, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      console.error('❌ Erro de validação:', error.errors);
      return NextResponse.json(
        { error: 'Dados inválidos', details: error.errors },
        { status: 400 }
      );
    }

    console.error('❌ Erro ao criar cartão:', error);
    console.error('Stack trace:', error instanceof Error ? error.stack : 'N/A');
    return NextResponse.json(
      { error: 'Erro ao criar cartão', details: error instanceof Error ? error.message : 'Erro desconhecido' },
      { status: 500 }
    );
  }
}
