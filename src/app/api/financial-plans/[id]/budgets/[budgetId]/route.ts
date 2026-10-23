import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';

import { authOptions } from '@/lib/auth-unified';
import { executeD1, queryD1One } from '@/lib/d1-client';

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string; budgetId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { id, budgetId } = await params;

    const existing = await queryD1One(
      `SELECT id
       FROM financial_plan_budgets
       WHERE id = ? AND planId = ? AND userId = ?
       LIMIT 1`,
      [budgetId, id, session.user.id]
    );

    if (!existing) {
      return NextResponse.json({ error: 'Item de orçamento não encontrado' }, { status: 404 });
    }

    const deleted = await executeD1(
      `DELETE FROM financial_plan_budgets WHERE id = ?`,
      [budgetId]
    );

    if (!deleted.success) {
      throw new Error(deleted.error || 'Erro ao deletar orçamento');
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Erro ao deletar item de orçamento (D1):', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}
