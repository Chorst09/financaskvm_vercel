import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { createPaymentPreference } from '@/lib/mercadopago';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    }

    const { planId } = await request.json();

    if (!planId) {
      return NextResponse.json({ error: 'planId é obrigatório' }, { status: 400 });
    }

    const plan = await prisma.licensePlan.findUnique({
      where: { id: planId },
    });

    if (!plan || !plan.isActive) {
      return NextResponse.json({ error: 'Plano não encontrado ou inativo' }, { status: 404 });
    }

    const userId = (session.user as any).id;
    if (!userId) {
      return NextResponse.json({ error: 'Sessão inválida' }, { status: 401 });
    }

    const orderId = `renewal_${userId}_${plan.id}_${Date.now()}`;

    const preference = await createPaymentPreference(
      `${plan.displayName} - Finanças Zen`,
      plan.price,
      1,
      {
        userId,
        userEmail: session.user.email,
        userName: session.user.name || 'Usuário',
        planId: plan.id,
        planName: plan.name,
        orderId,
        source: 'license-renewal',
      }
    );

    return NextResponse.json({
      checkoutUrl: preference.init_point,
      sandboxCheckoutUrl: preference.sandbox_init_point,
      preferenceId: preference.id,
      orderId,
    });
  } catch (error) {
    console.error('Erro ao criar checkout de renovação:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}
