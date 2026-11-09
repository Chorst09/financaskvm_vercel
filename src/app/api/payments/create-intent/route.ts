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
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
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
      return NextResponse.json({ error: 'Plano não encontrado' }, { status: 404 });
    }

    await assertCanManageFamilyPlan(session.user.id);

    const orderId = `order_${session.user.id}_${planId}_${Date.now()}`;

    const preference = await createPaymentPreference(
      `Licença ${plan.displayName} - Finanças Neon`,
      Number(plan.price || 0),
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

    const mpPublicKey = process.env.NEXT_PUBLIC_MERCADOPAGO_PUBLIC_KEY;
    const isSandbox =
      process.env.MERCADOPAGO_ACCESS_TOKEN?.startsWith('TEST-') ||
      mpPublicKey?.startsWith('TEST-') ||
      false;

    return NextResponse.json({
      preferenceId: preference.id,
      initPoint: preference.init_point,
      sandboxInitPoint: preference.sandbox_init_point,
      orderId,
      publicKey: mpPublicKey,
      isSandbox,
    });
  } catch (error) {
    if (error instanceof TenantAccessError) return NextResponse.json({ error: error.message }, { status: error.status });
    console.error('Erro ao criar preferência de pagamento (D1):', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}
