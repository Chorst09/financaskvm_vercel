import { syncFamilyPlanForOwner } from '@/lib/tenancy/billing';
import crypto from 'crypto';
import { addDays, addMonths } from 'date-fns';
import { NextRequest, NextResponse } from 'next/server';

import { prisma } from '@/lib/prisma';
import {
  getSubscriptionInfo,
  isSubscriptionAuthorized,
  isSubscriptionCancelled,
  verifyMercadoPagoWebhook,
} from '@/lib/mercadopago';
import { sendEmail, getNewLicenseEmailTemplate, getLicenseExpiredEmailTemplate } from '@/lib/email';

// ─── Helpers ─────────────────────────────────────────────────────────────────

function getIdFromResource(resource?: string | null): string {
  if (!resource) return '';
  // "https://api.mercadopago.com/preapproval/12345" → "12345"
  const match = resource.match(/\/preapproval\/([^?/]+)/);
  return match?.[1] ?? resource;
}

// ─── Idempotência — tabela reutilizada do fluxo de pagamentos ─────────────────

async function ensureSubscriptionEventsTable() {
  // Reutiliza a mesma tabela do webhook de pagamentos, diferenciada pelo prefixo "sub_"
  // Não cria tabela extra para manter schema enxuto
}

// ─── Handler principal ────────────────────────────────────────────────────────

export async function POST(request: NextRequest) {
  const rawBody = await request.text();
  let data: any = {};

  try {
    data = rawBody ? JSON.parse(rawBody) : {};
  } catch {
    console.warn('[SUB-HOOK] Payload não-JSON recebido');
  }

  const { searchParams } = new URL(request.url);

  // ── Identificar tipo do evento ──────────────────────────────────────────────
  const typeFromBody = String(data?.type ?? '');
  const topicFromQuery = searchParams.get('topic') ?? searchParams.get('type') ?? '';
  const actionFromBody = String(data?.action ?? '');

  const isSubscriptionEvent =
    typeFromBody === 'subscription_preapproval' ||
    topicFromQuery === 'preapproval' ||
    actionFromBody.startsWith('subscription_preapproval.');

  const isSubscriptionPaymentEvent =
    typeFromBody === 'subscription_authorized_payment' ||
    topicFromQuery === 'subscription_authorized_payment';

  if (!isSubscriptionEvent && !isSubscriptionPaymentEvent) {
    return NextResponse.json({ status: 'ignored', reason: 'not-a-subscription-event' });
  }

  // ── Extrair subscription ID ─────────────────────────────────────────────────
  const notificationId = String(
    data?.data?.id ??
    data?.id ??
    searchParams.get('id') ??
    getIdFromResource(data?.resource) ??
    ''
  ).trim();

  if (!notificationId) {
    return NextResponse.json({ error: 'subscription_id ausente no webhook' }, { status: 400 });
  }

  // ── Verificar assinatura HMAC ───────────────────────────────────────────────
  const webhookSecret = process.env.MERCADOPAGO_WEBHOOK_SECRET;
  if (webhookSecret) {
    const xSignature  = request.headers.get('x-signature') ?? '';
    const xRequestId  = request.headers.get('x-request-id') ?? '';
    const isValid = verifyMercadoPagoWebhook(xSignature, xRequestId, notificationId, webhookSecret);
    if (!isValid) {
      console.error('[SUB-HOOK] Assinatura inválida para id:', notificationId);
      return NextResponse.json({ error: 'Assinatura inválida' }, { status: 401 });
    }
  }

  try {
    // ── Buscar dados da subscription no MP ──────────────────────────────────
    const sub = await getSubscriptionInfo(notificationId);
    if (!sub?.id) {
      return NextResponse.json({ error: 'Subscription não encontrada' }, { status: 404 });
    }

    const subStatus   = String(sub.status ?? '');
    const metadata    = (sub as any).metadata ?? {};
    const userId      = String(metadata.userId ?? metadata.user_id ?? '').trim();
    const planId      = String(metadata.planId ?? metadata.plan_id ?? '').trim();
    const orderId     = String(metadata.orderId ?? '').trim();

    console.log('[SUB-HOOK] Evento:', { id: sub.id, status: subStatus, userId, planId });

    if (!userId || !planId) {
      console.warn('[SUB-HOOK] Metadata incompleto — ignorando:', { userId, planId });
      return NextResponse.json({ status: 'ignored', reason: 'missing-metadata' });
    }

    const [user, plan] = await Promise.all([
      prisma.user.findUnique({ where: { id: userId }, select: { id: true, email: true, name: true } }),
      prisma.licensePlan.findUnique({ where: { id: planId }, select: { id: true, displayName: true, durationDays: true, price: true } }),
    ]);

    if (!user || !plan) {
      console.warn('[SUB-HOOK] Usuário ou plano não encontrado:', { userId, planId });
      return NextResponse.json({ status: 'ignored', reason: 'user-or-plan-not-found' });
    }

    const now = new Date();

    // ── AUTHORIZED: subscription aprovada após trial → ativar licença ─────────
    if (isSubscriptionAuthorized(subStatus)) {
      // Calcular expiração: 1 mês a partir de agora (ciclo mensal)
      const expiryDate = addMonths(now, 1);
      const licenseKey = `LIC-SUB-${sub.id}`;

      // Verificar idempotência — licença com essa chave já existe?
      const existing = await prisma.license.findFirst({
        where: { licenseKey },
        select: { id: true },
      });

      if (!existing) {
        // Criar ou atualizar licença ativa
        const pendingLicense = await prisma.license.findFirst({
          where: { userId, planId, paymentStatus: 'pending' },
          orderBy: { createdAt: 'desc' },
          select: { id: true },
        });

        if (pendingLicense) {
          await prisma.license.update({
            where: { id: pendingLicense.id },
            data: {
              licenseKey,
              status: 'active',
              startDate: now,
              expiryDate,
              paymentStatus: 'paid',
              paymentAmount: Number(plan.price),
              paymentDate: now,
              notes: `Subscription MP: ${sub.id}`,
              updatedAt: now,
            },
          });
        } else {
          await prisma.license.create({
            data: {
              id: crypto.randomUUID(),
              userId,
              planId,
              licenseKey,
              status: 'active',
              startDate: now,
              expiryDate,
              autoRenew: true, // subscription = renovação automática
              paymentStatus: 'paid',
              paymentAmount: Number(plan.price),
              paymentDate: now,
              notes: `Subscription MP: ${sub.id}`,
              createdAt: now,
              updatedAt: now,
            },
          });
        }

        // Atualizar usuário — licença ativa, trial zerado
        await prisma.user.update({
          where: { id: userId },
          data: {
            status: 'active',
            licenseStatus: 'active',
            licenseExpiry: expiryDate,
            trialEndsAt: null,
            updatedAt: now,
          },
        });

        await syncFamilyPlanForOwner(userId);

        // Enviar email de confirmação
        try {
          await sendEmail({
            to: user.email,
            subject: '🎉 Sua assinatura foi ativada!',
            html: getNewLicenseEmailTemplate(user.name ?? 'Usuário', licenseKey, expiryDate),
          });
        } catch (emailErr) {
          console.error('[SUB-HOOK] Erro ao enviar email de ativação:', emailErr);
        }
      }

      return NextResponse.json({ status: 'processed', subscriptionId: sub.id, licenseKey });
    }

    // ── CANCELLED: subscription cancelada → expirar licença ───────────────────
    if (isSubscriptionCancelled(subStatus)) {
      await prisma.user.update({
        where: { id: userId },
        data: {
          licenseStatus: 'expired',
          updatedAt: now,
        },
      });

      await syncFamilyPlanForOwner(userId);

      // Expirar a licença ativa também
      await prisma.license.updateMany({
        where: { userId, planId, status: 'active' },
        data: { status: 'expired', updatedAt: now },
      });

      try {
        await sendEmail({
          to: user.email,
          subject: '❌ Sua assinatura foi cancelada',
          html: getLicenseExpiredEmailTemplate(user.name ?? 'Usuário'),
        });
      } catch (emailErr) {
        console.error('[SUB-HOOK] Erro ao enviar email de cancelamento:', emailErr);
      }

      return NextResponse.json({ status: 'processed', action: 'cancelled', subscriptionId: sub.id });
    }

    // ── PAUSED / outros → apenas logar ────────────────────────────────────────
    console.log('[SUB-HOOK] Status não tratado:', subStatus, '— nenhuma ação tomada');
    return NextResponse.json({ status: 'received', subscriptionStatus: subStatus });

  } catch (error) {
    console.error('[SUB-HOOK] Erro interno:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({ error: 'Método não permitido' }, { status: 405 });
}
