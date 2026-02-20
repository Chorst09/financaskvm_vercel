import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

type WebhookEventSummary = {
  payment_id: string;
  event_status: string;
  last_seen_at: Date;
};

async function getLatestWebhookEvent(userId: string): Promise<WebhookEventSummary | null> {
  try {
    const rows = await prisma.$queryRaw<WebhookEventSummary[]>`
      SELECT payment_id, event_status, last_seen_at
      FROM public.payment_webhook_events
      WHERE user_id = ${userId}
      ORDER BY last_seen_at DESC
      LIMIT 1
    `;
    return rows[0] || null;
  } catch {
    // Tabela de auditoria pode ainda não existir em ambientes sem webhooks recebidos.
    return null;
  }
}

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { id: true, status: true, licenseStatus: true },
    });

    if (!user) {
      return NextResponse.json({ error: 'Usuário não encontrado' }, { status: 404 });
    }

    const pendingLicense = await prisma.license.findFirst({
      where: {
        userId: user.id,
        paymentStatus: 'pending',
      },
      include: {
        plan: {
          select: {
            id: true,
            displayName: true,
            durationDays: true,
            price: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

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
        planId: pendingLicense.plan.id,
        planName: pendingLicense.plan.displayName,
        durationDays: pendingLicense.plan.durationDays,
        amount: pendingLicense.paymentAmount,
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
    console.error('Erro ao consultar pagamento pendente:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}
