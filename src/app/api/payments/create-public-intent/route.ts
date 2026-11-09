import { assertCanManageFamilyPlan } from '@/lib/tenancy/billing';
import { TenantAccessError } from '@/lib/tenancy/policy';
import { NextRequest, NextResponse } from 'next/server';

import { createPaymentPreference } from '@/lib/mercadopago';
import { queryD1One } from '@/lib/d1-client';

export async function POST(request: NextRequest) {
  console.log('[API-PAYMENT] Iniciando criação de intenção de pagamento público (D1)');

  try {
    const body = await request.json();
    const { planId, userEmail } = body;
    const normalizedEmail = typeof userEmail === 'string' ? userEmail.trim().toLowerCase() : '';

    if (!planId || !normalizedEmail) {
      return NextResponse.json({ error: 'planId e userEmail são obrigatórios' }, { status: 400 });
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

    const user = await queryD1One(
      `SELECT id, email, name, status
       FROM users
       WHERE LOWER(email) = LOWER(?)
       LIMIT 1`,
      [normalizedEmail]
    );

    if (!user) {
      return NextResponse.json(
        { error: 'Usuário não encontrado. Faça o cadastro antes de pagar.' },
        { status: 404 }
      );
    }

    if (user.status === 'rejected' || user.status === 'suspended') {
      return NextResponse.json({ error: 'Conta bloqueada. Entre em contato com o suporte.' }, { status: 403 });
    }

    await assertCanManageFamilyPlan(user.id);

    const orderId = `order_${Date.now()}_${user.id}`;

    const mpToken = process.env.MERCADOPAGO_ACCESS_TOKEN;
    const mpPublicKey = process.env.NEXT_PUBLIC_MERCADOPAGO_PUBLIC_KEY;
    const isSandbox = mpToken?.startsWith('TEST-') || mpPublicKey?.startsWith('TEST-') || false;
    if (!mpToken) {
      return NextResponse.json({ error: 'Configuração de pagamento não disponível' }, { status: 500 });
    }

    const preference = await createPaymentPreference(
      `${plan.displayName} - Finanças Zen`,
      Number(plan.price || 0),
      1,
      {
        planId: plan.id,
        userId: user.id,
        userEmail: user.email,
        userName: user.name || user.email,
        orderId,
        source: 'public-signup-checkout',
      }
    );

    return NextResponse.json({
      initPoint: preference.init_point,
      sandboxInitPoint: preference.sandbox_init_point,
      orderId,
      publicKey: mpPublicKey,
      isSandbox,
    });
  } catch (error) {
    if (error instanceof TenantAccessError) return NextResponse.json({ error: error.message }, { status: error.status });
    console.error('[API-PAYMENT] Erro ao criar intenção de pagamento público (D1):', error);
    if (error instanceof Error) {
      return NextResponse.json({ error: `Erro interno: ${error.message}` }, { status: 500 });
    }
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}
