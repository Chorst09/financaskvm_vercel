import { assertCanManageFamilyPlan } from '@/lib/tenancy/billing';
import { TenantAccessError } from '@/lib/tenancy/policy';
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';

import { authOptions } from '@/lib/auth-unified';
import { createPixPayment } from '@/lib/mercadopago';
import { queryD1One } from '@/lib/d1-client';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { planId, userEmail } = body;

    if (!planId) {
      return NextResponse.json({ error: 'planId é obrigatório' }, { status: 400 });
    }

    const session = await getServerSession(authOptions);
    const sessionEmail = session?.user?.email?.trim().toLowerCase() || '';
    const bodyEmail = typeof userEmail === 'string' ? userEmail.trim().toLowerCase() : '';
    const resolvedEmail = bodyEmail || sessionEmail;

    if (!resolvedEmail) {
      return NextResponse.json({ error: 'userEmail é obrigatório para checkout público' }, { status: 400 });
    }

    if (bodyEmail && sessionEmail && bodyEmail !== sessionEmail) {
      return NextResponse.json({ error: 'Email informado não corresponde ao usuário autenticado' }, { status: 403 });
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
      [resolvedEmail]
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

    const orderId = `pix_${Date.now()}_${user.id}`;

    if (!process.env.MERCADOPAGO_ACCESS_TOKEN) {
      return NextResponse.json({ error: 'Configuração de pagamento não disponível' }, { status: 500 });
    }

    const pixPayment = await createPixPayment(
      Number(plan.price || 0),
      user.email,
      `${plan.displayName} - Finanças Zen`,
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
      paymentId: pixPayment.id,
      qrCode: pixPayment.point_of_interaction?.transaction_data?.qr_code,
      qrCodeBase64: pixPayment.point_of_interaction?.transaction_data?.qr_code_base64,
      ticketUrl: pixPayment.point_of_interaction?.transaction_data?.ticket_url,
      orderId,
    });
  } catch (error) {
    if (error instanceof TenantAccessError) return NextResponse.json({ error: error.message }, { status: error.status });
    console.error('[API-PIX] Erro ao criar pagamento PIX (D1):', error);
    if (error instanceof Error) {
      return NextResponse.json({ error: `Erro interno: ${error.message}` }, { status: 500 });
    }

    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}
