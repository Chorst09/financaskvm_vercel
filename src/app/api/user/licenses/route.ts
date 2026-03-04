import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';

import { authOptions } from '@/lib/auth-d1';
import { queryD1All } from '@/lib/d1-client';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    }

    const userId = (session.user as any).id;

    const licenses = await queryD1All(
      `SELECT
         l.id,
         l.userId,
         l.planId,
         l.licenseKey,
         l.status,
         l.startDate,
         l.expiryDate,
         l.autoRenew,
         l.paymentStatus,
         l.paymentAmount,
         l.paymentDate,
         l.notes,
         l.createdAt,
         l.updatedAt,
         p.displayName as plan_displayName,
         p.durationDays as plan_durationDays
       FROM licenses l
       LEFT JOIN license_plans p ON p.id = l.planId
       WHERE l.userId = ?
       ORDER BY datetime(l.createdAt) DESC`,
      [userId]
    );

    return NextResponse.json(
      licenses.map((license: any) => ({
        ...license,
        autoRenew: Boolean(license.autoRenew),
        paymentAmount: Number(license.paymentAmount || 0),
        plan: license.plan_displayName
          ? {
              displayName: license.plan_displayName,
              durationDays: Number(license.plan_durationDays || 0),
            }
          : null,
      }))
    );
  } catch (error) {
    console.error('Erro ao buscar licenças (D1):', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}
