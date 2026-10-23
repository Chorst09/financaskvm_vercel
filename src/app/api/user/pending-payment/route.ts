import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';

import { authOptions } from '@/lib/auth-unified';
import { queryD1One } from '@/lib/d1-client';

type WebhookEventSummary = {
  payment_id: string;
  event_status: string;
  last_seen_at: string;
};

async function getLatestWebhookEvent(userId: string): Promise<WebhookEventSummary | null> {
  try {
    const row = await queryD1One(
      `SELECT payment_id, event_status, last_seen_at
       FROM payment_webhook_events
       WHERE user_id = ?
       ORDER BY datetime(last_seen_at) DESC
       LIMIT 1`,
      [userId]
    );
    return row || null;
  } catch {
    return null;
  }
}

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    }

    const user = await queryD1One(
      `SELECT id, status, licenseStatus
       FROM users
       WHERE LOWER(email) = LOWER(?)
       LIMIT 1`,
      [session.user.email]
    );

    if (!user) {
      return NextResponse.json({ error: 'Usuário não encontrado' }, { status: 404 });
    }

    const pendingLicense = await queryD1One(
      `SELECT
         l.id,
         l.planId,
         l.paymentAmount,
         l.paymentStatus,
         l.createdAt,
         l.updatedAt,
         l.notes,
         p.displayName as plan_displayName,
         p.durationDays as plan_durationDays,
         p.price as plan_price
       FROM licenses l
       LEFT JOIN license_plans p ON p.id = l.planId
       WHERE l.userId = ? AND l.paymentStatus = 'pending'
       ORDER BY datetime(l.createdAt) DESC
       LIMIT 1`,
      [user.id]
    );

    if (!pendingLicense) {
      return NextResponse.json({
        hasPendingPayment: false,
        userStatus: user.status,
        licenseStatus: user.licenseStatus,
      });
    }

    const webhookEvent = await getLatestWebhookEvent(user.id);

    return NextResponse.json({
      hasPendingPayment: true,
      userStatus: user.status,
      licenseStatus: user.licenseStatus,
      pendingPayment: {
        licenseId: pendingLicense.id,
        planId: pendingLicense.planId,
        planName: pendingLicense.plan_displayName,
        durationDays: Number(pendingLicense.plan_durationDays || 0),
        amount: Number(pendingLicense.paymentAmount || pendingLicense.plan_price || 0),
        paymentStatus: pendingLicense.paymentStatus,
        createdAt: pendingLicense.createdAt,
        updatedAt: pendingLicense.updatedAt,
        notes: pendingLicense.notes,
      },
      webhookEvent: webhookEvent
        ? {
            paymentId: webhookEvent.payment_id,
            status: webhookEvent.event_status,
            lastSeenAt: webhookEvent.last_seen_at,
          }
        : null,
    });
  } catch (error) {
    console.error('Erro ao consultar pagamento pendente (D1):', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}
