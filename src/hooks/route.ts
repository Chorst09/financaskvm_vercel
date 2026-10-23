import { getServerSession } from 'next-auth/next';
import { NextResponse } from 'next/server';

import { authOptions } from '@/lib/auth-unified';
import { executeD1, queryD1All } from '@/lib/d1-client';
import { generateCashFlowProjection } from '@/lib/planning-helpers';

export async function POST(_request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
  }

  const userId = session.user.id;

  try {
    const accounts = await queryD1All(
      `SELECT balance FROM bank_accounts WHERE userId = ?`,
      [userId]
    );

    const currentBalance = accounts.reduce(
      (sum: number, acc: any) => sum + Number(acc.balance || 0),
      0
    );

    const projectionPoints = await generateCashFlowProjection(userId, currentBalance, 12);

    await executeD1(`DELETE FROM cash_flow_projections WHERE userId = ?`, [userId]);

    for (const point of projectionPoints) {
      await executeD1(
        `INSERT INTO cash_flow_projections (id, userId, date, projectedBalance, createdAt, updatedAt)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          crypto.randomUUID(),
          userId,
          new Date(point.date).toISOString(),
          point.projectedBalance,
          new Date().toISOString(),
          new Date().toISOString(),
        ]
      );
    }

    return NextResponse.json(projectionPoints);
  } catch (error) {
    console.error('Erro ao gerar projeção de fluxo de caixa (D1):', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}
