import { syncFamilyPlanForOwner } from '@/lib/tenancy/billing';
import { randomBytes } from 'crypto';
import { NextRequest, NextResponse } from 'next/server';

import { executeD1, queryD1One } from '@/lib/d1-client';
import { getNewLicenseEmailTemplate, sendEmail } from '@/lib/email';
import { requireMaster, managementError } from '@/lib/tenancy/management';

function generateLicenseKey(): string {
  const prefix = 'FZ';
  const random = randomBytes(8).toString('hex').toUpperCase();
  return `${prefix}-${random.slice(0, 4)}-${random.slice(4, 8)}-${random.slice(8, 12)}`;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (body.action === 'test_payment') {
      // Test payments never activate licenses in production. Real payment
      // confirmation belongs to the provider-validated Mercado Pago handlers.
      if (process.env.NODE_ENV === 'production') {
        return NextResponse.json({ error: 'Pagamento de teste indisponível' }, { status: 403 });
      }
      await requireMaster();
      const { userId, planId, amount } = body;
      await createLicense(userId, planId, Number(amount || 0));
      return NextResponse.json({ success: true, message: 'Licença criada (teste)' });
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    return managementError(error);
  }
}

async function createLicense(userId: string, planId: string, amount: number) {
  const plan = await queryD1One(
    `SELECT id, durationDays FROM license_plans WHERE id = ? LIMIT 1`,
    [planId]
  );

  if (!plan) {
    throw new Error('Plano não encontrado');
  }

  const startDate = new Date();
  const expiryDate = new Date(startDate.getTime() + Number(plan.durationDays || 0) * 24 * 60 * 60 * 1000);
  const now = new Date().toISOString();

  const licenseId = crypto.randomUUID();
  const licenseKey = generateLicenseKey();

  const created = await executeD1(
    `INSERT INTO licenses (
       id, userId, planId, licenseKey, status, startDate, expiryDate,
       autoRenew, paymentStatus, paymentAmount, paymentDate, notes, createdAt, updatedAt
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      licenseId,
      userId,
      planId,
      licenseKey,
      'active',
      startDate.toISOString(),
      expiryDate.toISOString(),
      0,
      'paid',
      amount,
      now,
      'Pagamento processado automaticamente',
      now,
      now,
    ]
  );

  if (!created.success) {
    throw new Error(created.error || 'Falha ao criar licença');
  }

  const userUpdated = await executeD1(
    `UPDATE users
     SET licenseStatus = 'active', licenseExpiry = ?, status = 'active', updatedAt = ?
     WHERE id = ?`,
    [expiryDate.toISOString(), now, userId]
  );

  if (!userUpdated.success) {
    throw new Error(userUpdated.error || 'Falha ao atualizar usuário');
  }

  await syncFamilyPlanForOwner(userId);

  const user = await queryD1One(
    `SELECT email, name FROM users WHERE id = ? LIMIT 1`,
    [userId]
  );

  if (user?.email) {
    await sendEmail({
      to: user.email,
      subject: '🎉 Sua licença foi ativada!',
      html: getNewLicenseEmailTemplate(user.name || 'Usuário', licenseKey, expiryDate),
    });
  }

  return {
    id: licenseId,
    licenseKey,
    expiryDate,
  };
}
