import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';

import { authOptions } from '@/lib/auth-unified';
import { queryD1All } from '@/lib/d1-client';

function isMissingColumnError(error: unknown): boolean {
  const message = error instanceof Error ? error.message.toLowerCase() : '';
  return message.includes('no such column');
}

function isMissingTableError(error: unknown): boolean {
  const message = error instanceof Error ? error.message.toLowerCase() : '';
  return message.includes('no such table');
}

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    }

    const userId = (session.user as any).id;

    let licenses: any[] = [];

    try {
      licenses = await queryD1All(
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
           p.durationDays as plan_durationDays,
           p.price as plan_price
         FROM licenses l
         LEFT JOIN license_plans p ON p.id = l.planId
         WHERE l.userId = ?
         ORDER BY datetime(l.createdAt) DESC`,
        [userId]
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
               l.planId,
               l.licenseKey,
               l.status,
               l.createdAt as startDate,
               l.expiryDate,
               0 as autoRenew,
               CASE WHEN l.status = 'pending' THEN 'pending' ELSE 'paid' END as paymentStatus,
               COALESCE(p.price, 0) as paymentAmount,
               l.createdAt as paymentDate,
               NULL as notes,
               l.createdAt,
               l.updatedAt,
               p.displayName as plan_displayName,
               p.durationDays as plan_durationDays,
               p.price as plan_price
             FROM licenses l
             LEFT JOIN license_plans p ON p.id = l.planId
             WHERE l.userId = ?
             ORDER BY datetime(l.createdAt) DESC`,
            [userId]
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

    return NextResponse.json(
      licenses.map((license: any) => ({
        ...license,
        autoRenew: Boolean(license.autoRenew),
        paymentAmount: Number(license.paymentAmount ?? license.plan_price ?? 0),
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
