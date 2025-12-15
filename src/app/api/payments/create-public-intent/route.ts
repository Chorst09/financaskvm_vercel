import { NextRequest, NextResponse } from 'next/server';
import { createPaymentPreference } from '@/lib/mercadopago';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const { planId, userEmail } = await request.json();

    if (!planId || !userEmail) {
      return NextResponse.json(
        { error: 'planId e userEmail são obrigatórios' },
        { status: 400 }
      );
    }

    // Buscar o plano
    const plan = await prisma.licensePlan.findUnique({
      where: { id: planId },
    });

    if (!plan || !plan.isActive) {
      return NextResponse.json(
        { error: 'Plano não encontrado ou inativo' },
        { status: 404 }
      );
    }

    // Verificar se o usuário existe
    const user = await prisma.user.findUnique({
      where: { email: userEmail },
    });

    if (!user) {
      return NextResponse.json(
        { error: 'Usuário não encontrado' },
        { status: 404 }
      );
    }

    // Gerar ID único para o pedido
    const orderId = `order_${Date.now()}_${user.id}`;

    // Criar preferência de pagamento
    const preference = await createPaymentPreference(
      `${plan.displayName} - Finanças em Mãos`,
      plan.price,
      1,
      {
        planId: plan.id,
        userId: user.id,
        userEmail: user.email,
        userName: user.name,
        orderId,
      }
    );

    return NextResponse.json({
      initPoint: preference.init_point,
      sandboxInitPoint: preference.sandbox_init_point,
      orderId,
      publicKey: process.env.NEXT_PUBLIC_MERCADOPAGO_PUBLIC_KEY,
    });

  } catch (error) {
    console.error('Erro ao criar intenção de pagamento público:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}