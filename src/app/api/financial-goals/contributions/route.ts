import { NextRequest, NextResponse } from 'next/server';

import { queryD1All } from '@/lib/d1-client';
import { getSessionUser } from '@/lib/api-session';

export async function GET(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const contributions = await queryD1All(
      `SELECT id, userId, goalId, date, type, amount, description, createdAt, updatedAt, familyId
       FROM financial_goal_contributions
       WHERE userId = ?
       ORDER BY datetime(date) DESC`,
      [user.id]
    );

    return NextResponse.json(contributions);
  } catch (error) {
    console.error('Erro ao buscar contribuições de metas (D1):', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}
