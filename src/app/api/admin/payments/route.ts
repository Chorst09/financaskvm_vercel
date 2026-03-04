import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';

import { authOptions } from '@/lib/auth-d1';
import { queryD1All } from '@/lib/d1-client';

function isMissingColumnError(error: unknown): boolean {
  const message = error instanceof Error ? error.message.toLowerCase() : '';
  return message.includes('no such column');
}

function isMissingTableError(error: unknown): boolean {
  const message = error instanceof Error ? error.message.toLowerCase() : '';
  return message.includes('no such table');
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || (session.user as any).role !== 'admin') {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 403 });
    }

    let licenses: any[] = [];

    try {
      licenses = await queryD1All(
        `SELECT
           l.id,
           l.userId,
           l.licenseKey,
           l.status,
           l.paymentStatus,
           l.paymentAmount,
           l.paymentDate,
           l.expiryDate,
           l.createdAt,
           u.name as user_name,
           u.email as user_email,
           p.displayName as plan_displayName,
           p.price as plan_price
         FROM licenses l
         LEFT JOIN users u ON u.id = l.userId
         LEFT JOIN license_plans p ON p.id = l.planId
         ORDER BY datetime(l.createdAt) DESC`
      );
    } catch (error) {
      if (isMissingTableError(error)) {
        licenses = [];
      } else if (!isMissingColumnError(error)) {
        throw error;
      } else {
        try {
          licenses = await queryD1All(
            `SELECT
               l.id,
               l.userId,
               l.licenseKey,
               l.status,
               l.expiryDate,
               l.createdAt,
               u.name as user_name,
               u.email as user_email,
               p.displayName as plan_displayName,
               p.price as plan_price
             FROM licenses l
             LEFT JOIN users u ON u.id = l.userId
             LEFT JOIN license_plans p ON p.id = l.planId
             ORDER BY datetime(l.createdAt) DESC`
          );
        } catch (fallbackError) {
          if (isMissingTableError(fallbackError)) {
            licenses = [];
          } else {
            throw fallbackError;
          }
        }
      }
    }

    const payments = licenses.map((license: any) => ({
      id: license.id,
      userId: license.userId,
      userName: license.user_name || 'Sem nome',
      userEmail: license.user_email,
      planName: license.plan_displayName,
      amount: Number(license.paymentAmount ?? license.plan_price ?? 0),
      status: license.paymentStatus || (license.status === 'pending' ? 'pending' : 'paid'),
      paymentDate: license.paymentDate || license.createdAt,
      expiryDate: license.expiryDate,
      paymentMethod: 'Mercado Pago',
      transactionId: license.licenseKey,
    }));

    const stats = {
      totalRevenue: payments
        .filter((p: any) => p.status === 'paid')
        .reduce((sum: number, p: any) => sum + Number(p.amount || 0), 0),
      totalPayments: licenses.length,
      pendingPayments: payments.filter((p: any) => p.status === 'pending').length,
      activeSubscriptions: licenses.filter(
        (l: any) => l.status === 'active' && l.expiryDate && new Date(l.expiryDate) > new Date()
      ).length,
    };

    return NextResponse.json({ payments, stats });
  } catch (error) {
    console.error('Erro ao buscar pagamentos (D1):', error);
    return NextResponse.json({ error: 'Erro ao buscar pagamentos' }, { status: 500 });
  }
}
