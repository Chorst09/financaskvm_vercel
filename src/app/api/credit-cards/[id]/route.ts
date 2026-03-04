import { NextRequest, NextResponse } from 'next/server';
import { queryD1One, executeD1 } from '@/lib/d1-client';
import { getSessionUser } from '@/lib/api-session';

function transformCard(row: any, transactionsCount = 0) {
  const limit = Number(row.limit || 0);
  const dueDay = Number(row.dueDay || 1);

  return {
    id: row.id,
    userId: row.userId,
    name: row.name,
    bankName: row.name,
    cardNumber: row.cardNumber,
    cardFlag: row.cardNumber,
    limit,
    creditLimit: limit,
    currentBalance: Number(row.currentBalance || 0),
    dueDay,
    dueDateDay: dueDay,
    closingDay: Number(row.closingDay || dueDay),
    logoKey: row.logoKey ?? null,
    photoUrl: row.photoUrl ?? null,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    familyId: row.familyId ?? null,
    transactionsCount: Number(transactionsCount || 0),
  };
}

async function findCard(cardId: string, userId: string) {
  return queryD1One(
    `SELECT id, userId, name, cardNumber, "limit" as "limit", currentBalance, dueDay, closingDay,
            logoKey, photoUrl, createdAt, updatedAt, familyId
     FROM credit_cards
     WHERE id = ? AND userId = ?
     LIMIT 1`,
    [cardId, userId]
  );
}

async function countTransactions(cardId: string, userId: string) {
  const row = await queryD1One(
    `SELECT COUNT(*) as count
     FROM transactions
     WHERE creditCardId = ? AND userId = ?`,
    [cardId, userId]
  );

  return Number(row?.count || 0);
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();

    if (!user) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { id } = await params;

    if (!id || typeof id !== 'string' || !id.trim()) {
      return NextResponse.json(
        { error: 'ID do cartão é obrigatório' },
        { status: 400 }
      );
    }

    const card = await findCard(id.trim(), user.id);

    if (!card) {
      return NextResponse.json(
        { error: 'Cartão não encontrado' },
        { status: 404 }
      );
    }

    const transactionsCount = await countTransactions(card.id, user.id);

    return NextResponse.json(transformCard(card, transactionsCount));
  } catch (error) {
    console.error('Erro ao buscar cartão (D1):', error);
    return NextResponse.json(
      { error: 'Erro ao buscar cartão' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();

    if (!user) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { id } = await params;

    if (!id || typeof id !== 'string' || !id.trim()) {
      return NextResponse.json(
        { error: 'ID do cartão é obrigatório' },
        { status: 400 }
      );
    }

    const cardId = id.trim();

    const existingCard = await findCard(cardId, user.id);

    if (!existingCard) {
      return NextResponse.json(
        { error: 'Cartão não encontrado' },
        { status: 404 }
      );
    }

    const body = await request.json();
    const sets: string[] = [];
    const values: any[] = [];

    if (body.name !== undefined) {
      if (typeof body.name !== 'string' || body.name.trim().length === 0) {
        return NextResponse.json({ error: 'Nome é obrigatório' }, { status: 400 });
      }
      sets.push('name = ?');
      values.push(body.name.trim());
    }

    if (body.cardNumber !== undefined) {
      if (typeof body.cardNumber !== 'string' || body.cardNumber.trim().length === 0) {
        return NextResponse.json({ error: 'Bandeira é obrigatória' }, { status: 400 });
      }
      sets.push('cardNumber = ?');
      values.push(body.cardNumber.trim());
    }

    if (body.limit !== undefined) {
      const limit = Number(body.limit);
      if (Number.isNaN(limit) || limit < 0) {
        return NextResponse.json({ error: 'Limite deve ser um número positivo' }, { status: 400 });
      }
      sets.push('"limit" = ?');
      values.push(limit);
    }

    if (body.dueDay !== undefined) {
      const dueDay = Number(body.dueDay);
      if (Number.isNaN(dueDay) || dueDay < 1 || dueDay > 31) {
        return NextResponse.json({ error: 'Dia do vencimento deve ser entre 1 e 31' }, { status: 400 });
      }
      sets.push('dueDay = ?');
      values.push(dueDay);
    }

    if (body.closingDay !== undefined) {
      const closingDay = Number(body.closingDay);
      if (Number.isNaN(closingDay) || closingDay < 1 || closingDay > 31) {
        return NextResponse.json({ error: 'Dia do fechamento deve ser entre 1 e 31' }, { status: 400 });
      }
      sets.push('closingDay = ?');
      values.push(closingDay);
    }

    if (body.logoKey !== undefined) {
      sets.push('logoKey = ?');
      values.push(body.logoKey || null);
    }

    if (body.photoUrl !== undefined) {
      sets.push('photoUrl = ?');
      values.push(body.photoUrl || null);
    }

    if (sets.length > 0) {
      sets.push('updatedAt = ?');
      values.push(new Date().toISOString());

      const updated = await executeD1(
        `UPDATE credit_cards
         SET ${sets.join(', ')}
         WHERE id = ? AND userId = ?`,
        [...values, cardId, user.id]
      );

      if (!updated.success) {
        throw new Error(updated.error || 'Erro ao atualizar cartão');
      }
    }

    const card = await findCard(cardId, user.id);
    const transactionsCount = await countTransactions(cardId, user.id);

    return NextResponse.json(transformCard(card, transactionsCount));
  } catch (error) {
    console.error('Erro ao atualizar cartão (D1):', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor', details: error instanceof Error ? error.message : 'Erro desconhecido' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();

    if (!user) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { id } = await params;

    if (!id || typeof id !== 'string' || !id.trim()) {
      return NextResponse.json(
        { error: 'ID do cartão é obrigatório' },
        { status: 400 }
      );
    }

    const cardId = id.trim();

    const existingCard = await findCard(cardId, user.id);

    if (!existingCard) {
      return NextResponse.json(
        { error: 'Cartão não encontrado' },
        { status: 404 }
      );
    }

    const transactionsCount = await countTransactions(cardId, user.id);

    if (transactionsCount > 0) {
      const detach = await executeD1(
        `UPDATE transactions
         SET creditCardId = NULL, updatedAt = ?
         WHERE creditCardId = ? AND userId = ?`,
        [new Date().toISOString(), cardId, user.id]
      );

      if (!detach.success) {
        throw new Error(detach.error || 'Erro ao remover vínculo das transações');
      }
    }

    const deleted = await executeD1(
      `DELETE FROM credit_cards WHERE id = ? AND userId = ?`,
      [cardId, user.id]
    );

    if (!deleted.success) {
      throw new Error(deleted.error || 'Erro ao excluir cartão');
    }

    return NextResponse.json({
      success: true,
      message: 'Cartão excluído com sucesso',
      transactionsUpdated: transactionsCount,
    });
  } catch (error) {
    console.error('Erro ao excluir cartão (D1):', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor', details: error instanceof Error ? error.message : 'Erro desconhecido' },
      { status: 500 }
    );
  }
}
