import { assertCanManageFamilyPlan } from '@/lib/tenancy/billing';
import { TenantAccessError } from '@/lib/tenancy/policy';
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-d1';
import { createTrialSubscription } from '@/lib/mercadopago';
import { prisma } from '@/lib/prisma';

const TRIAL_DAYS = 7;

/**
 * POST /api/payments/create-trial-subscription
 *
 * Cria uma assinatura PreApproval no Mercado Pago com free_trial de 7 dias.
 * O cartão é cadastrado agora; a primeira cobrança ocorre apenas após o trial.
 *
 * Body: { planId: string, userEmail?: string }
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { planId, userEmail } = body as { planId?: string; userEmail?: string };

    if (!planId) {
      return NextResponse.json({ error: 'planId é obrigatório' }, { status: 400 });
    }

    // Resolver email: sessão autenticada tem prioridade
    const session = await getServerSession(authOptions);
    const sessionEmail = session?.user?.email?.trim().toLowerCase() ?? '';
    const bodyEmail = typeof userEmail === 'string' ? userEmail.trim().toLowerCase() : '';
    const resolvedEmail = sessionEmail || bodyEmail;

    if (!resolvedEmail) {
      return NextResponse.json(
        { error: 'Usuário não autenticado. Faça login ou informe o email.' },
        { status: 401 }
      );
    }

    // Garantir que os dois emails batem quando ambos presentes
    if (sessionEmail && bodyEmail && sessionEmail !== bodyEmail) {
      return NextResponse.json(
        { error: 'Email informado não corresponde ao usuário autenticado.' },
        { status: 403 }
      );
    }

    // Buscar plano
    const plan = await prisma.licensePlan.findFirst({
      where: { id: planId, isActive: true },
      select: { id: true, displayName: true, durationDays: true, price: true },
    });

    if (!plan) {
      return NextResponse.json({ error: 'Plano não encontrado ou inativo.' }, { status: 404 });
    }

    // Buscar usuário
    const user = await prisma.user.findFirst({
      where: { email: resolvedEmail },
      select: { id: true, email: true, name: true, status: true, licenseStatus: true },
    });

    if (!user) {
      return NextResponse.json(
        { error: 'Usuário não encontrado. Faça o cadastro primeiro.' },
        { status: 404 }
      );
    }

    if (user.status === 'rejected' || user.status === 'suspended') {
      return NextResponse.json(
        { error: 'Conta bloqueada. Entre em contato com o suporte.' },
        { status: 403 }
      );
    }

    // Não permitir criar segunda subscription de trial se já tem uma ativa
    if (user.licenseStatus === 'trial' || user.licenseStatus === 'active') {
      return NextResponse.json(
        { error: 'Usuário já possui acesso ativo. Não é possível criar um novo trial.' },
        { status: 409 }
      );
    }

    await assertCanManageFamilyPlan(user.id);

    const orderId = `trial_${user.id}_${Date.now()}`;

    const subscription = await createTrialSubscription({
      planId: plan.id,
      planTitle: plan.displayName,
      amount: plan.price,
      userId: user.id,
      userEmail: user.email,
      userName: user.name ?? user.email,
      trialDays: TRIAL_DAYS,
      orderId,
    });

    if (!subscription.init_point) {
      throw new Error('init_point não retornado pelo Mercado Pago');
    }

    // Registrar a subscription pendente no banco para rastreabilidade
    await prisma.user.update({
      where: { id: user.id },
      data: {
        licenseStatus: 'trial',
        trialEndsAt: new Date(Date.now() + TRIAL_DAYS * 24 * 60 * 60 * 1000),
        status: 'active',
        updatedAt: new Date(),
      },
    });

    return NextResponse.json({
      subscriptionId: subscription.id,
      initPoint: subscription.init_point,
      trialDays: TRIAL_DAYS,
      orderId,
      status: subscription.status,
    });
  } catch (error) {
    if (error instanceof TenantAccessError) return NextResponse.json({ error: error.message }, { status: error.status });
    console.error('[TRIAL-SUB] Erro ao criar subscription trial:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}
