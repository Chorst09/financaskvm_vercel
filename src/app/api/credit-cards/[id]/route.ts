import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const creditCardUpdateSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório').optional(),
  cardNumber: z.string().min(1, 'Bandeira é obrigatória').optional(),
  limit: z.number().nonnegative('Limite deve ser positivo').optional(),
  dueDay: z.number().min(1).max(31).optional(),
  closingDay: z.number().min(1).max(31).optional(),
  logoKey: z.string().optional(),
  photoUrl: z.string().optional(),
});

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const card = await prisma.creditCard.findFirst({
      where: {
        id: params.id,
        userId: session.user.id,
      },
      include: {
        transactions: {
          select: { id: true },
        },
      },
    });

    if (!card) {
      return NextResponse.json(
        { error: 'Cartão não encontrado' },
        { status: 404 }
      );
    }

    // Transformar dados para corresponder ao formato esperado
    const transformedCard = {
      ...card,
      bankName: card.name,
      cardFlag: card.cardNumber,
      creditLimit: card.limit,
      dueDateDay: card.dueDay,
    };

    return NextResponse.json(transformedCard);
  } catch (error) {
    console.error('Erro ao buscar cartão:', error);
    return NextResponse.json(
      { error: 'Erro ao buscar cartão' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const body = await request.json();
    console.log('📝 Atualizando cartão:', params.id, body);
    
    const validatedData = creditCardUpdateSchema.parse(body);

    // Verificar se o cartão pertence ao usuário
    const existingCard = await prisma.creditCard.findFirst({
      where: {
        id: params.id,
        userId: session.user.id,
      },
    });

    if (!existingCard) {
      return NextResponse.json(
        { error: 'Cartão não encontrado' },
        { status: 404 }
      );
    }

    const card = await prisma.creditCard.update({
      where: { id: params.id },
      data: {
        name: validatedData.name,
        cardNumber: validatedData.cardNumber,
        limit: validatedData.limit,
        dueDay: validatedData.dueDay,
        closingDay: validatedData.closingDay,
        logoKey: validatedData.logoKey,
        photoUrl: validatedData.photoUrl,
      },
    });

    console.log('✅ Cartão atualizado:', card.id);

    // Transformar dados para corresponder ao formato esperado
    const transformedCard = {
      ...card,
      bankName: card.name,
      cardFlag: card.cardNumber,
      creditLimit: card.limit,
      dueDateDay: card.dueDay,
    };

    return NextResponse.json(transformedCard);
  } catch (error) {
    if (error instanceof z.ZodError) {
      console.error('❌ Erro de validação:', error.errors);
      return NextResponse.json(
        { error: 'Dados inválidos', details: error.errors },
        { status: 400 }
      );
    }

    console.error('❌ Erro ao atualizar cartão:', error);
    return NextResponse.json(
      { error: 'Erro ao atualizar cartão' },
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

    console.log('🗑️ Excluindo cartão:', params.id);

    // Verificar se o cartão pertence ao usuário
    const existingCard = await prisma.creditCard.findFirst({
      where: {
        id: params.id,
        userId: session.user.id,
      },
    });

    if (!existingCard) {
      return NextResponse.json(
        { error: 'Cartão não encontrado' },
        { status: 404 }
      );
    }

    await prisma.creditCard.delete({
      where: { id: params.id },
    });

    console.log('✅ Cartão excluído:', params.id);

    return NextResponse.json({ success: true, message: 'Cartão excluído com sucesso' });
  } catch (error) {
    console.error('❌ Erro ao excluir cartão:', error);
    return NextResponse.json(
      { error: 'Erro ao excluir cartão' },
      { status: 500 }
    );
  }
}
