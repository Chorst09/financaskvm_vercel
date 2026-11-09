import { assertCanManageFamilyPlan } from '@/lib/tenancy/billing';
import { TenantAccessError } from '@/lib/tenancy/policy';
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';

import { authOptions } from '@/lib/auth-unified';
import { createPaymentPreference } from '@/lib/mercadopago';
import { queryD1One } from '@/lib/d1-client';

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

    const plan = await queryD1One(
      `SELECT id, name, displayName, price, isActive
       FROM license_plans
       WHERE id = ?
       LIMIT 1`,
      [planId]
    );

    if (!plan || !Boolean(plan.isActive)) {
      return NextResponse.json({ error: 'Plano não encontrado ou inativo' }, { status: 404 });
    }

    const userId = (session.user as any).id;
    if (!userId) {
      return NextResponse.json({ error: 'Sessão inválida' }, { status: 401 });
    }

    await assertCanManageFamilyPlan(userId);

    const orderId = `renewal_${userId}_${plan.id}_${Date.now()}`;

    const preference = await createPaymentPreference(
      `${plan.displayName} - Finanças Zen`,
      Number(plan.price || 0),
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

    const isSandbox = process.env.MERCADOPAGO_ACCESS_TOKEN?.startsWith('TEST-') || false;

    return NextResponse.json({
      checkoutUrl: preference.init_point,
      sandboxCheckoutUrl: preference.sandbox_init_point,
      preferenceId: preference.id,
      orderId,
      isSandbox,
    });
  } catch (error) {
    if (error instanceof TenantAccessError) return NextResponse.json({ error: error.message }, { status: error.status });
    console.error('Erro ao criar checkout de renovação (D1):', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}
