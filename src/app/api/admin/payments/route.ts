import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';

import { authOptions } from '@/lib/auth-d1';
import { queryD1All } from '@/lib/d1-client';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || (session.user as any).role !== 'admin') {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 403 });
    }

    const licenses = await queryD1All(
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
         p.displayName as plan_displayName
       FROM licenses l
       LEFT JOIN users u ON u.id = l.userId
       LEFT JOIN license_plans p ON p.id = l.planId
       ORDER BY datetime(l.createdAt) DESC`
    );

    const payments = licenses.map((license: any) => ({
      id: license.id,
      userId: license.userId,
      userName: license.user_name || 'Sem nome',
      userEmail: license.user_email,
      planName: license.plan_displayName,
      amount: Number(license.paymentAmount || 0),
      status: license.paymentStatus,
      paymentDate: license.paymentDate || license.createdAt,
      expiryDate: license.expiryDate,
      paymentMethod: 'Mercado Pago',
      transactionId: license.licenseKey,
    }));

    const stats = {
      totalRevenue: licenses
        .filter((l: any) => l.paymentStatus === 'paid')
        .reduce((sum: number, l: any) => sum + Number(l.paymentAmount || 0), 0),
      totalPayments: licenses.length,
      pendingPayments: licenses.filter((l: any) => l.paymentStatus === 'pending').length,
      activeSubscriptions: licenses.filter(
        (l: any) => l.status === 'active' && new Date(l.expiryDate) > new Date()
      ).length,
    };

    return NextResponse.json({ payments, stats });
  } catch (error) {
    console.error('Erro ao buscar pagamentos (D1):', error);
    return NextResponse.json({ error: 'Erro ao buscar pagamentos' }, { status: 500 });
  }
}
