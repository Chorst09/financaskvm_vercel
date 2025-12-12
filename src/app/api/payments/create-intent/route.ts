import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { createPaymentPreference } from '@/lib/mercadopago';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.email) {
      return NextResponse.json(
        { error: 'Não autorizado' },
        { status: 401 }
      );
    }

    const { planId, paymentType = 'preference' } = await request.json();

    if (!planId) {
      return NextResponse.json(
        { error: 'planId é obrigatório' },
        { status: 400 }
      );
    }

    // Verificar se o plano existe
    const plan = await prisma.licensePlan.findUnique({
      where: { id: planId }
    });

    if (!plan) {
      return NextResponse.json(
        { error: 'Plano não encontrado' },
        { status: 404 }
      );
    }

    // Gerar ID único para o pedido
    const orderId = `order_${session.user.id}_${planId}_${Date.now()}`;

    // Criar preferência de pagamento no Mercado Pago
    const preference = await createPaymentPreference(
      `Licença ${plan.displayName} - Finanças Neon`,
      plan.price,
      1,
      {
        userId: session.user.id!,
        userEmail: session.user.email,
        userName: session.user.name || 'Usuário',
        planId: plan.id,
        planName: plan.name,
        orderId,
      }
    );

    return NextResponse.json({
      preferenceId: preference.id,
      initPoint: preference.init_point,
      sandboxInitPoint: preference.sandbox_init_point,
      orderId,
      publicKey: process.env.NEXT_PUBLIC_MERCADOPAGO_PUBLIC_KEY,
    });

  } catch (error) {
    console.error('Erro ao criar preferência de pagamento:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}