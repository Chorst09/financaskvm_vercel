import { syncFamilyPlanForOwner } from '@/lib/tenancy/billing';
import crypto from 'crypto';
import { addDays } from 'date-fns';
import { NextRequest, NextResponse } from 'next/server';

import { executeD1, queryD1One } from '@/lib/d1-client';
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
  if (!resource) return '';
  const match = resource.match(/\/payments\/(\d+)/);
  return match?.[1] || '';
}

async function ensureWebhookEventsTable() {
  await executeD1(
    `CREATE TABLE IF NOT EXISTS payment_webhook_events (
       id TEXT PRIMARY KEY,
       payment_id TEXT NOT NULL UNIQUE,
       notification_type TEXT,
       notification_action TEXT,
       event_status TEXT NOT NULL DEFAULT 'received',
       process_count INTEGER NOT NULL DEFAULT 1,
       first_seen_at TEXT NOT NULL,
       last_seen_at TEXT NOT NULL,
       user_id TEXT,
       plan_id TEXT,
       payload TEXT,
       payment_snapshot TEXT,
       last_error TEXT
     )`
  );

  await executeD1(
    `CREATE INDEX IF NOT EXISTS idx_payment_webhook_events_user
     ON payment_webhook_events(user_id)`
  );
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

  const now = new Date().toISOString();
  const payloadJson = JSON.stringify(input.payload ?? {});

  const upsert = await executeD1(
    `INSERT INTO payment_webhook_events (
       id,
       payment_id,
       notification_type,
       notification_action,
       event_status,
       process_count,
       first_seen_at,
       last_seen_at,
       payload,
       user_id,
       plan_id,
       last_error
     ) VALUES (?, ?, ?, ?, 'received', 1, ?, ?, ?, ?, ?, NULL)
     ON CONFLICT(payment_id) DO UPDATE SET
       process_count = payment_webhook_events.process_count + 1,
       last_seen_at = excluded.last_seen_at,
       notification_type = excluded.notification_type,
       notification_action = excluded.notification_action,
       payload = excluded.payload,
       user_id = COALESCE(excluded.user_id, payment_webhook_events.user_id),
       plan_id = COALESCE(excluded.plan_id, payment_webhook_events.plan_id),
       last_error = NULL`,
    [
      crypto.randomUUID(),
      input.paymentId,
      input.notificationType || null,
      input.notificationAction || null,
      now,
      now,
      payloadJson,
      input.userId || null,
      input.planId || null,
    ]
  );

  if (!upsert.success) {
    throw new Error(upsert.error || 'Falha ao registrar evento webhook');
  }

  const row = await queryD1One(
    `SELECT id, payment_id, event_status, process_count, user_id, plan_id
     FROM payment_webhook_events
     WHERE payment_id = ?
     LIMIT 1`,
    [input.paymentId]
  );

  return (row || null) as WebhookEventRow | null;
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

  const fields = ['event_status = ?', 'last_seen_at = ?'];
  const values: any[] = [input.eventStatus, new Date().toISOString()];

  if (input.userId !== undefined) {
    fields.push('user_id = COALESCE(?, user_id)');
    values.push(input.userId || null);
  }

  if (input.planId !== undefined) {
    fields.push('plan_id = COALESCE(?, plan_id)');
    values.push(input.planId || null);
  }

  if (input.snapshot !== undefined) {
    fields.push('payment_snapshot = ?');
    values.push(JSON.stringify(input.snapshot));
  }

  fields.push('last_error = ?');
  values.push(input.lastError || null);

  values.push(input.paymentId);

  const updated = await executeD1(
    `UPDATE payment_webhook_events
     SET ${fields.join(', ')}
     WHERE payment_id = ?`,
    values
  );

  if (!updated.success) {
    throw new Error(updated.error || 'Falha ao atualizar status de webhook');
  }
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
      console.warn('Payload não JSON no webhook Mercado Pago:', parseError);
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

    const paymentStatus = String(paymentInfo.status || '');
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
      return NextResponse.json({ status: 'ignored', reason: 'missing-metadata', paymentId });
    }

    const [user, plan] = await Promise.all([
      queryD1One(`SELECT id, email, name FROM users WHERE id = ? LIMIT 1`, [userId]),
      queryD1One(`SELECT id, displayName, durationDays, price FROM license_plans WHERE id = ? LIMIT 1`, [planId]),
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

    // ── Idempotência forte: verificar antes de qualquer escrita ──────────────
    // Checa tanto pela licenseKey quanto por notes para cobrir re-entregas
    // e re-tentativas do Mercado Pago (race-condition safe via UNIQUE no D1)
    const alreadyProcessed = await queryD1One(
      `SELECT id FROM licenses
       WHERE licenseKey = ? OR notes = ?
       LIMIT 1`,
      [paymentLicenseKey, paymentNote]
    );

    if (alreadyProcessed) {
      await syncFamilyPlanForOwner(userId);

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

      // Responder 200 para o Mercado Pago não re-enviar
      return NextResponse.json({
        status: 'already_processed',
        paymentId,
        licenseId: alreadyProcessed.id,
      });
    }

    // Segundo bloqueio: se event_status já é 'processed' no log, licença pode
    // ter sido criada mas o INSERT na tabela licenses ainda não foi commitado
    // (janela de race condition muito estreita — cobertura defensiva)
    if (initialEvent?.event_status === 'processing') {
      return NextResponse.json({
        status: 'processing',
        paymentId,
        message: 'Pagamento em processamento — aguarde',
      });
    }

    // Marcar como 'processing' para bloquear re-entregas concorrentes
    await updateWebhookEventStatus({
      paymentId,
      userId,
      planId,
      eventStatus: 'processing',
    });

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

      await executeD1(
        `UPDATE licenses
         SET notes = ?, updatedAt = ?
         WHERE userId = ? AND planId = ? AND paymentStatus = 'pending'`,
        [`Pagamento MP ${paymentId} bloqueado para revisão: ${mismatchReason}`, new Date().toISOString(), userId, planId]
      );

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
      const expiryDate = addDays(startDate, Number(plan.durationDays || 0));
      const approvedAt = new Date(paymentInfo.date_approved || paymentInfo.date_created || startDate);

      const pendingLicense = await queryD1One(
        `SELECT id
         FROM licenses
         WHERE userId = ? AND planId = ? AND paymentStatus = 'pending'
         ORDER BY datetime(createdAt) DESC
         LIMIT 1`,
        [userId, planId]
      );

      let licenseId = pendingLicense?.id || crypto.randomUUID();
      const now = new Date().toISOString();

      if (pendingLicense) {
        const updated = await executeD1(
          `UPDATE licenses
           SET
             licenseKey = ?,
             status = 'active',
             startDate = ?,
             expiryDate = ?,
             paymentStatus = 'paid',
             paymentAmount = ?,
             paymentDate = ?,
             notes = ?,
             updatedAt = ?
           WHERE id = ?`,
          [
            paymentLicenseKey,
            startDate.toISOString(),
            expiryDate.toISOString(),
            paidAmount,
            approvedAt.toISOString(),
            paymentNote,
            now,
            pendingLicense.id,
          ]
        );

        if (!updated.success) {
          throw new Error(updated.error || 'Erro ao atualizar licença pendente');
        }
      } else {
        const created = await executeD1(
          `INSERT INTO licenses (
             id, userId, planId, licenseKey, status, startDate, expiryDate,
             autoRenew, paymentStatus, paymentAmount, paymentDate, notes, createdAt, updatedAt
           ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            licenseId,
            userId,
            planId,
            paymentLicenseKey,
            'active',
            startDate.toISOString(),
            expiryDate.toISOString(),
            0,
            'paid',
            paidAmount,
            approvedAt.toISOString(),
            paymentNote,
            now,
            now,
          ]
        );

        if (!created.success) {
          throw new Error(created.error || 'Erro ao criar licença');
        }
      }

      const userUpdated = await executeD1(
        `UPDATE users
         SET status = 'active', licenseStatus = 'active', licenseExpiry = ?, trialEndsAt = NULL, updatedAt = ?
         WHERE id = ?`,
        [expiryDate.toISOString(), now, userId]
      );

      if (!userUpdated.success) {
        throw new Error(userUpdated.error || 'Erro ao atualizar usuário após pagamento');
      }

      await syncFamilyPlanForOwner(userId);

      await updateWebhookEventStatus({
        paymentId,
        userId,
        planId,
        eventStatus: 'processed',
        snapshot: {
          paymentStatus: paymentInfo.status,
          licenseId,
          paidAmount,
          expiryDate: expiryDate.toISOString(),
        },
      });

      try {
        await sendEmail({
          to: user.email,
          subject: '🎉 Sua licença foi ativada!',
          html: getNewLicenseEmailTemplate(user.name || 'Usuário', paymentLicenseKey, expiryDate),
        });
      } catch (emailError) {
        console.error('Erro ao enviar email para usuário:', emailError);
      }

      try {
        await sendAdminPaymentNotification(
          user.name || user.email,
          user.email,
          plan.displayName,
          paidAmount,
          paymentId,
          paymentLicenseKey,
          expiryDate
        );
      } catch (emailError) {
        console.error('Erro ao enviar notificação ao admin:', emailError);
      }

      return NextResponse.json({
        status: 'processed',
        paymentId,
        paymentStatus: paymentInfo.status,
        licenseId,
      });
    }

    if (isPaymentRejected(paymentStatus)) {
      await executeD1(
        `UPDATE licenses
         SET paymentStatus = 'failed', notes = ?, updatedAt = ?
         WHERE userId = ? AND planId = ? AND paymentStatus = 'pending'`,
        [`Pagamento MP ${paymentId} com status ${paymentInfo.status}`, new Date().toISOString(), userId, planId]
      );

      await updateWebhookEventStatus({
        paymentId,
        userId,
        planId,
        eventStatus: 'failed',
        snapshot: { paymentStatus: paymentInfo.status },
      });
    } else if (isPaymentPending(paymentStatus)) {
      await executeD1(
        `UPDATE licenses
         SET notes = ?, updatedAt = ?
         WHERE userId = ? AND planId = ? AND paymentStatus = 'pending'`,
        [`Pagamento MP ${paymentId} em processamento (${paymentInfo.status})`, new Date().toISOString(), userId, planId]
      );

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
    console.error('Erro no webhook do Mercado Pago (D1):', error);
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
