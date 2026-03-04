import { NextRequest, NextResponse } from 'next/server';
import { randomBytes } from 'crypto';
import { getServerSession } from 'next-auth';

import { authOptions } from '@/lib/auth-d1';
import { executeD1, queryD1All, queryD1One } from '@/lib/d1-client';

function generateLicenseKey(): string {
  const prefix = 'FZ';
  const random = randomBytes(8).toString('hex').toUpperCase();
  return `${prefix}-${random.slice(0, 4)}-${random.slice(4, 8)}-${random.slice(8, 12)}`;
}

function isMissingColumnError(error: unknown): boolean {
  const message = error instanceof Error ? error.message.toLowerCase() : '';
  return message.includes('no such column');
}

function isMissingTableError(error: unknown): boolean {
  const message = error instanceof Error ? error.message.toLowerCase() : '';
  return message.includes('no such table');
}

async function fetchLicensesRows(whereSql: string, params: any[], suffixSql = '') {
  try {
    return await queryD1All(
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
         u.id as user_id,
         u.name as user_name,
         u.email as user_email,
         p.id as plan_id,
         p.displayName as plan_displayName,
         p.durationDays as plan_durationDays
       FROM licenses l
       LEFT JOIN users u ON u.id = l.userId
       LEFT JOIN license_plans p ON p.id = l.planId
       ${whereSql}
       ${suffixSql}`,
      params
    );
  } catch (error) {
    if (isMissingTableError(error)) {
      return [];
    }

    if (!isMissingColumnError(error)) {
      throw error;
    }

    try {
      return await queryD1All(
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
           u.id as user_id,
           u.name as user_name,
           u.email as user_email,
           p.id as plan_id,
           p.displayName as plan_displayName,
           p.durationDays as plan_durationDays
         FROM licenses l
         LEFT JOIN users u ON u.id = l.userId
         LEFT JOIN license_plans p ON p.id = l.planId
         ${whereSql}
         ${suffixSql}`,
        params
      );
    } catch (fallbackError) {
      if (isMissingTableError(fallbackError)) {
        return [];
      }
      throw fallbackError;
    }
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user || (session.user as any).role !== 'admin') {
      return NextResponse.json({ error: 'Acesso negado' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '10', 10);
    const status = searchParams.get('status');
    const userId = searchParams.get('userId');

    const where: string[] = [];
    const params: any[] = [];

    if (status) {
      where.push('l.status = ?');
      params.push(status);
    }

    if (userId) {
      where.push('l.userId = ?');
      params.push(userId);
    }

    const whereSql = where.length > 0 ? `WHERE ${where.join(' AND ')}` : '';

    let total = 0;
    try {
      const totalRow = await queryD1One(
        `SELECT COUNT(*) as count
         FROM licenses l
         ${whereSql}`,
        params
      );
      total = Number(totalRow?.count || 0);
    } catch (error) {
      if (!isMissingTableError(error)) {
        throw error;
      }
      total = 0;
    }

    const licenses = await fetchLicensesRows(
      whereSql,
      [...params, limit, (page - 1) * limit],
      `ORDER BY datetime(l.createdAt) DESC
       LIMIT ? OFFSET ?`
    );

    return NextResponse.json({
      licenses: licenses.map((license: any) => ({
        id: license.id,
        userId: license.userId,
        planId: license.planId,
        licenseKey: license.licenseKey,
        status: license.status,
        startDate: license.startDate,
        expiryDate: license.expiryDate,
        autoRenew: Boolean(license.autoRenew),
        paymentStatus: license.paymentStatus,
        paymentAmount: Number(license.paymentAmount || 0),
        paymentDate: license.paymentDate,
        notes: license.notes,
        createdAt: license.createdAt,
        updatedAt: license.updatedAt,
        user: license.user_id
          ? {
              id: license.user_id,
              name: license.user_name,
              email: license.user_email,
            }
          : null,
        plan: license.plan_id
          ? {
              displayName: license.plan_displayName,
              durationDays: license.plan_durationDays,
            }
          : null,
      })),
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Erro ao buscar licenças (D1):', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user || (session.user as any).role !== 'admin') {
      return NextResponse.json({ error: 'Acesso negado' }, { status: 403 });
    }

    const data = await request.json();
    const { userId, planId, paymentAmount, notes } = data;

    let plan: any = null;
    try {
      plan = await queryD1One(
        `SELECT id, displayName, durationDays, price
         FROM license_plans
         WHERE id = ?
         LIMIT 1`,
        [planId]
      );
    } catch (error) {
      if (isMissingTableError(error)) {
        return NextResponse.json(
          { error: 'Schema de licenças não inicializado no D1' },
          { status: 503 }
        );
      }
      throw error;
    }

    if (!plan) {
      return NextResponse.json({ error: 'Plano não encontrado' }, { status: 404 });
    }

    const startDate = new Date();
    const expiryDate = new Date(startDate.getTime() + Number(plan.durationDays) * 24 * 60 * 60 * 1000);

    const licenseId = crypto.randomUUID();
    const now = new Date().toISOString();

    let created = await executeD1(
      `INSERT INTO licenses (
         id, userId, planId, licenseKey, status, startDate, expiryDate, autoRenew,
         paymentStatus, paymentAmount, paymentDate, notes, createdAt, updatedAt
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        licenseId,
        userId,
        planId,
        generateLicenseKey(),
        'active',
        startDate.toISOString(),
        expiryDate.toISOString(),
        0,
        'paid',
        paymentAmount || Number(plan.price),
        now,
        notes || null,
        now,
        now,
      ]
    );

    if (!created.success && created.error?.toLowerCase().includes('no such column')) {
      created = await executeD1(
        `INSERT INTO licenses (
           id, userId, planId, licenseKey, status, expiryDate, createdAt, updatedAt
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          licenseId,
          userId,
          planId,
          generateLicenseKey(),
          'active',
          expiryDate.toISOString(),
          now,
          now,
        ]
      );
    }

    if (!created.success) {
      throw new Error(created.error || 'Erro ao criar licença');
    }

    const userUpdated = await executeD1(
      `UPDATE users
       SET licenseStatus = 'active', licenseExpiry = ?, status = 'active', updatedAt = ?
       WHERE id = ?`,
      [expiryDate.toISOString(), now, userId]
    );

    if (!userUpdated.success) {
      throw new Error(userUpdated.error || 'Erro ao atualizar usuário');
    }

    const rows = await fetchLicensesRows(`WHERE l.id = ?`, [licenseId], `LIMIT 1`);
    const license = rows[0] || null;

    return NextResponse.json({
      ...license,
      user: {
        name: license?.user_name,
        email: license?.user_email,
      },
      plan: {
        displayName: license?.plan_displayName,
      },
    });
  } catch (error) {
    console.error('Erro ao criar licença (D1):', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}
