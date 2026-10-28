import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-unified';
import { queryD1One } from '@/lib/d1-client';

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { id } = await params;
    // Idempotente: confirma apenas esta previsão e preserva a data original do pagamento.
    const updated = await queryD1One(
      `UPDATE forecast_items
       SET paidAt = COALESCE(paidAt, ?), updatedAt = ?
       WHERE id = ? AND userId = ? AND dueDate IS NOT NULL
       RETURNING id`,
      [new Date(), new Date(), id, session.user.id]
    );
    if (!updated) {
      return NextResponse.json({ error: 'Vencimento não encontrado' }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Erro ao confirmar pagamento do vencimento:', error);
    return NextResponse.json({ error: 'Erro ao confirmar pagamento' }, { status: 500 });
  }
}
