import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import { addDays } from 'date-fns';
import { prisma } from '@/lib/prisma';
import {
  getPaymentInfo,
  isPaymentApproved,
  isPaymentPending,
  isPaymentRejected,
  verifyMercadoPagoWebhook,
} from '@/lib/mercadopago';
import { getNewLicenseEmailTemplate, sendAdminPaymentNotification, sendEmail } from '@/lib/email';

const EXPECTED_CURRENCY = 'BRL';

type WebhookEventRow = {
  id: string;
  payment_id: string;
  event_status: string;
  process_count: number;
  user_id: string | null;
  plan_id: string | null;
};

function getLicenseKeyFromPaymentId(paymentId: string) {
  return `LIC-MP-${paymentId}`;
}

function getPaymentIdFromResource(resource?: string | null): string {
  if (!resource) {
    return '';
  }

  const match = resource.match(/\/payments\/(\d+)/);
  return match?.[1] || '';
}

async function ensureWebhookEventsTable() {
  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS public.payment_webhook_events (
      id TEXT PRIMARY KEY,
      payment_id TEXT NOT NULL UNIQUE,
      notification_type TEXT,
      notification_action TEXT,
      event_status TEXT NOT NULL DEFAULT 'received',
      process_count INTEGER NOT NULL DEFAULT 1,
      first_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      user_id TEXT,
      plan_id TEXT,
      payload JSONB,
      payment_snapshot JSONB,
      last_error TEXT
    )
  `);

  await prisma.$executeRawUnsafe(`
    CREATE INDEX IF NOT EXISTS idx_payment_webhook_events_user
    ON public.payment_webhook_events(user_id)
  `);
}

async function upsertWebhookEvent(input: {
  paymentId: string;
  notificationType?: string;
  notificationAction?: string;
  payload: unknown;
  userId?: string;
  planId?: string;
}) {
  await ensureWebhookEventsTable();

  const payloadJson = JSON.stringify(input.payload ?? {});

  const rows = await prisma.$queryRaw<WebhookEventRow[]>`
    INSERT INTO public.payment_webhook_events (
      id,
      payment_id,
      notification_type,
      notification_action,
      event_status,
      payload,
      user_id,
      plan_id
    )
    VALUES (
      ${crypto.randomUUID()},
      ${input.paymentId},
      ${input.notificationType || null},
      ${input.notificationAction || null},
      'received',
      CAST(${payloadJson} AS jsonb),
      ${input.userId || null},
      ${input.planId || null}
    )
    ON CONFLICT (payment_id) DO UPDATE
    SET
      process_count = public.payment_webhook_events.process_count + 1,
      last_seen_at = NOW(),
      notification_type = EXCLUDED.notification_type,
      notification_action = EXCLUDED.notification_action,
      payload = EXCLUDED.payload,
      user_id = COALESCE(EXCLUDED.user_id, public.payment_webhook_events.user_id),
      plan_id = COALESCE(EXCLUDED.plan_id, public.payment_webhook_events.plan_id),
      last_error = NULL
    RETURNING id, payment_id, event_status, process_count, user_id, plan_id
  `;

  return rows[0];
}

async function updateWebhookEventStatus(input: {
  paymentId: string;
  eventStatus: string;
  userId?: string;
  planId?: string;
  snapshot?: unknown;
  lastError?: string;
}) {
  await ensureWebhookEventsTable();

  const baseData = {
    eventStatus: input.eventStatus,
    userId: input.userId || null,
    planId: input.planId || null,
    lastError: input.lastError || null,
    paymentId: input.paymentId,
  };

  if (input.snapshot !== undefined) {
    const snapshotJson = JSON.stringify(input.snapshot ?? null);
    await prisma.$executeRaw`
      UPDATE public.payment_webhook_events
      SET
        event_status = ${baseData.eventStatus},
        last_seen_at = NOW(),
        user_id = COALESCE(${baseData.userId}, user_id),
        plan_id = COALESCE(${baseData.planId}, plan_id),
        payment_snapshot = CAST(${snapshotJson} AS jsonb),
        last_error = ${baseData.lastError}
      WHERE payment_id = ${baseData.paymentId}
    `;
    return;
  }

  await prisma.$executeRaw`
    UPDATE public.payment_webhook_events
    SET
      event_status = ${baseData.eventStatus},
      last_seen_at = NOW(),
      user_id = COALESCE(${baseData.userId}, user_id),
      plan_id = COALESCE(${baseData.planId}, plan_id),
      last_error = ${baseData.lastError}
    WHERE payment_id = ${baseData.paymentId}
  `;
}

export async function POST(request: NextRequest) {
  let trackedPaymentId = '';
  let trackedUserId = '';
  let trackedPlanId = '';

  try {
    const { searchParams } = new URL(request.url);
    const rawBody = await request.text();
    let data: any = {};

    try {
      data = rawBody ? JSON.parse(rawBody) : {};
    } catch (parseError) {
      console.warn('Payload não JSON no webhook Mercado Pago. Continuando com query params.', parseError);
    }

    const topicFromQuery = searchParams.get('topic') || searchParams.get('type') || '';
    const typeFromBody = String(data?.type || '');
    const actionFromBody = String(data?.action || '');
    const resourcePaymentId = getPaymentIdFromResource(data?.resource);
    const notificationPaymentId = String(
      data?.data?.id ||
        data?.id ||
        searchParams.get('id') ||
        searchParams.get('data.id') ||
        resourcePaymentId ||
        ''
    ).trim();

    const isPaymentNotification =
      typeFromBody === 'payment' ||
      topicFromQuery === 'payment' ||
      actionFromBody.startsWith('payment.');

    if (!isPaymentNotification) {
      return NextResponse.json({ status: 'ignored', reason: 'not-a-payment-notification' });
    }

    if (!notificationPaymentId) {
      return NextResponse.json({ error: 'payment_id ausente no webhook' }, { status: 400 });
    }

    trackedPaymentId = notificationPaymentId;

    const initialEvent = await upsertWebhookEvent({
      paymentId: notificationPaymentId,
      notificationType: typeFromBody || topicFromQuery || undefined,
      notificationAction: actionFromBody || undefined,
      payload: {
        query: Object.fromEntries(searchParams.entries()),
        body: data,
      },
    });

    if (initialEvent?.event_status === 'processed') {
      return NextResponse.json({
        status: 'already_processed',
        paymentId: notificationPaymentId,
        processCount: initialEvent.process_count,
      });
    }

    const xSignature = request.headers.get('x-signature') || '';
    const xRequestId = request.headers.get('x-request-id') || '';
    const webhookSecret = process.env.MERCADOPAGO_WEBHOOK_SECRET;

    if (webhookSecret) {
      const isValid = verifyMercadoPagoWebhook(
        xSignature,
        xRequestId,
        notificationPaymentId,
        webhookSecret
      );

      if (!isValid) {
        await updateWebhookEventStatus({
          paymentId: notificationPaymentId,
          eventStatus: 'invalid_signature',
          lastError: 'Assinatura inválida',
        });
        return NextResponse.json({ error: 'Assinatura inválida' }, { status: 401 });
      }
    } else {
      console.warn('MERCADOPAGO_WEBHOOK_SECRET não configurado. Assinatura não validada.');
    }

    const paymentInfo = await getPaymentInfo(notificationPaymentId);
    if (!paymentInfo?.id) {
      await updateWebhookEventStatus({
        paymentId: notificationPaymentId,
        eventStatus: 'payment_not_found',
        lastError: 'Pagamento não encontrado no Mercado Pago',
      });
      return NextResponse.json({ error: 'Pagamento não encontrado' }, { status: 404 });
    }

    const paymentId = String(paymentInfo.id);
    trackedPaymentId = paymentId;
    const paymentStatus = String(paymentInfo.status || '');

    if (paymentId !== notificationPaymentId) {
      await upsertWebhookEvent({
        paymentId,
        notificationType: typeFromBody || topicFromQuery || undefined,
        notificationAction: actionFromBody || undefined,
        payload: {
          mirroredFromNotificationId: notificationPaymentId,
          body: data,
        },
      });
    }

    const paymentNote = `Pagamento MP: ${paymentId}`;
    const paymentLicenseKey = getLicenseKeyFromPaymentId(paymentId);
    const metadata = paymentInfo.metadata || {};
    const userId = String(metadata.userId || metadata.user_id || '').trim();
    const planId = String(metadata.planId || metadata.plan_id || '').trim();
    trackedUserId = userId;
    trackedPlanId = planId;

    if (!userId || !planId) {
      await updateWebhookEventStatus({
        paymentId,
        eventStatus: 'invalid_metadata',
        snapshot: { paymentStatus: paymentInfo.status, metadata },
        lastError: 'Metadata incompleto',
      });
      return NextResponse.json({
        status: 'ignored',
        reason: 'missing-metadata',
        paymentId,
      });
    }

    const [user, plan] = await Promise.all([
      prisma.user.findUnique({ where: { id: userId } }),
      prisma.licensePlan.findUnique({ where: { id: planId } }),
    ]);

    if (!user) {
      await updateWebhookEventStatus({
        paymentId,
        userId,
        planId,
        eventStatus: 'user_not_found',
        snapshot: { paymentStatus: paymentInfo.status },
        lastError: 'Usuário não encontrado',
      });
      return NextResponse.json({ status: 'ignored', reason: 'user-not-found', paymentId });
    }

    if (!plan) {
      await updateWebhookEventStatus({
        paymentId,
        userId,
        planId,
        eventStatus: 'plan_not_found',
        snapshot: { paymentStatus: paymentInfo.status },
        lastError: 'Plano não encontrado',
      });
      return NextResponse.json({ status: 'ignored', reason: 'plan-not-found', paymentId });
    }

    const alreadyProcessed = await prisma.license.findFirst({
      where: {
        OR: [{ licenseKey: paymentLicenseKey }, { notes: paymentNote }],
      },
      select: { id: true },
    });

    if (alreadyProcessed) {
      await updateWebhookEventStatus({
        paymentId,
        userId,
        planId,
        eventStatus: 'processed',
        snapshot: {
          paymentStatus: paymentInfo.status,
          licenseId: alreadyProcessed.id,
          reason: 'license-already-processed',
        },
      });

      return NextResponse.json({
        status: 'already_processed',
        paymentId,
        licenseId: alreadyProcessed.id,
      });
    }

    const paidAmount = Number(paymentInfo.transaction_amount || 0);
    const expectedAmount = Number(plan.price || 0);
    const amountDiff = Math.abs(paidAmount - expectedAmount);
    const paymentCurrency = String((paymentInfo as any).currency_id || '').toUpperCase();
    const isCurrencyValid = !paymentCurrency || paymentCurrency === EXPECTED_CURRENCY;
    const isAmountValid = amountDiff <= 0.01;

    if (isPaymentApproved(paymentStatus) && (!isCurrencyValid || !isAmountValid)) {
      const mismatchReason = !isCurrencyValid
        ? `Moeda inválida (${paymentCurrency || 'N/A'})`
        : `Valor divergente (${paidAmount} vs ${expectedAmount})`;

      await prisma.license.updateMany({
        where: { userId, planId, paymentStatus: 'pending' },
        data: {
          notes: `Pagamento MP ${paymentId} bloqueado para revisão: ${mismatchReason}`,
        },
      });

      await updateWebhookEventStatus({
        paymentId,
        userId,
        planId,
        eventStatus: 'amount_or_currency_mismatch',
        snapshot: {
          paymentStatus: paymentInfo.status,
          paymentCurrency,
          paidAmount,
          expectedAmount,
        },
        lastError: mismatchReason,
      });

      return NextResponse.json(
        {
          status: 'ignored',
          reason: 'amount-or-currency-mismatch',
          paymentId,
        },
        { status: 409 }
      );
    }

    if (isPaymentApproved(paymentStatus)) {
      const startDate = new Date();
      const expiryDate = addDays(startDate, plan.durationDays);
      const approvedAt = new Date(paymentInfo.date_approved || paymentInfo.date_created || startDate);
      let license:
        | {
            id: string;
            licenseKey: string;
            expiryDate: Date;
          }
        | null = null;

      try {
        license = await prisma.$transaction(async (tx) => {
          const pendingLicense = await tx.license.findFirst({
            where: { userId, planId, paymentStatus: 'pending' },
            orderBy: { createdAt: 'desc' },
            select: { id: true },
          });

          const savedLicense = pendingLicense
            ? await tx.license.update({
                where: { id: pendingLicense.id },
                data: {
                  licenseKey: paymentLicenseKey,
                  status: 'active',
                  startDate,
                  expiryDate,
                  paymentStatus: 'paid',
                  paymentAmount: paidAmount,
                  paymentDate: approvedAt,
                  notes: paymentNote,
                },
                select: { id: true, licenseKey: true, expiryDate: true },
              })
            : await tx.license.create({
                data: {
                  userId,
                  planId,
                  licenseKey: paymentLicenseKey,
                  status: 'active',
                  startDate,
                  expiryDate,
                  paymentStatus: 'paid',
                  paymentAmount: paidAmount,
                  paymentDate: approvedAt,
                  notes: paymentNote,
                },
                select: { id: true, licenseKey: true, expiryDate: true },
              });

          await tx.user.update({
            where: { id: userId },
            data: {
              status: 'active',
              licenseStatus: 'active',
              licenseExpiry: expiryDate,
              trialEndsAt: null,
            },
          });

          return savedLicense;
        });
      } catch (dbError) {
        if (dbError instanceof Prisma.PrismaClientKnownRequestError && dbError.code === 'P2002') {
          const existingLicense = await prisma.license.findUnique({
            where: { licenseKey: paymentLicenseKey },
            select: { id: true, licenseKey: true, expiryDate: true },
          });
          if (existingLicense) {
            license = existingLicense;
          }
        } else {
          throw dbError;
        }
      }

      if (!license) {
        await updateWebhookEventStatus({
          paymentId,
          userId,
          planId,
          eventStatus: 'error',
          snapshot: { paymentStatus: paymentInfo.status },
          lastError: 'Falha ao criar/atualizar licença',
        });
        return NextResponse.json({ error: 'Erro ao processar licença' }, { status: 500 });
      }

      await updateWebhookEventStatus({
        paymentId,
        userId,
        planId,
        eventStatus: 'processed',
        snapshot: {
          paymentStatus: paymentInfo.status,
          licenseId: license.id,
          paidAmount,
          expiryDate: license.expiryDate,
        },
      });

      try {
        await sendEmail({
          to: user.email,
          subject: '🎉 Sua licença foi ativada!',
          html: getNewLicenseEmailTemplate(user.name || 'Usuário', license.licenseKey, license.expiryDate),
        });
      } catch (emailError) {
        console.error('Erro ao enviar email de confirmação ao usuário:', emailError);
      }

      try {
        await sendAdminPaymentNotification(
          user.name || user.email,
          user.email,
          plan.displayName,
          paidAmount,
          paymentId,
          license.licenseKey,
          license.expiryDate
        );
      } catch (emailError) {
        console.error('Erro ao enviar notificação de pagamento ao admin:', emailError);
      }

      return NextResponse.json({
        status: 'processed',
        paymentId,
        paymentStatus: paymentInfo.status,
        licenseId: license.id,
      });
    }

    if (isPaymentRejected(paymentStatus)) {
      await prisma.license.updateMany({
        where: { userId, planId, paymentStatus: 'pending' },
        data: {
          paymentStatus: 'failed',
          notes: `Pagamento MP ${paymentId} com status ${paymentInfo.status}`,
        },
      });

      await updateWebhookEventStatus({
        paymentId,
        userId,
        planId,
        eventStatus: 'failed',
        snapshot: { paymentStatus: paymentInfo.status },
      });
    } else if (isPaymentPending(paymentStatus)) {
      await prisma.license.updateMany({
        where: { userId, planId, paymentStatus: 'pending' },
        data: {
          notes: `Pagamento MP ${paymentId} em processamento (${paymentInfo.status})`,
        },
      });

      await updateWebhookEventStatus({
        paymentId,
        userId,
        planId,
        eventStatus: 'pending',
        snapshot: { paymentStatus: paymentInfo.status },
      });
    } else {
      await updateWebhookEventStatus({
        paymentId,
        userId,
        planId,
        eventStatus: 'received',
        snapshot: { paymentStatus: paymentInfo.status },
      });
    }

    return NextResponse.json({
      status: 'processed',
      paymentId,
      paymentStatus: paymentInfo.status,
    });
  } catch (error) {
    console.error('Erro no webhook do Mercado Pago:', error);
    const errorMessage = error instanceof Error ? error.message : 'Erro interno do servidor';

    if (trackedPaymentId) {
      try {
        await updateWebhookEventStatus({
          paymentId: trackedPaymentId,
          userId: trackedUserId || undefined,
          planId: trackedPlanId || undefined,
          eventStatus: 'error',
          lastError: errorMessage,
        });
      } catch (auditError) {
        console.error('Erro ao registrar falha no log de webhook:', auditError);
      }
    }

    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({ error: 'Método não permitido' }, { status: 405 });
}
