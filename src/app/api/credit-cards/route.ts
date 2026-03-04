import { NextRequest, NextResponse } from 'next/server';
import { queryD1All, executeD1 } from '@/lib/d1-client';
import { ensureSessionUserExists, getSessionUser } from '@/lib/api-session';
import { z } from 'zod';

const creditCardSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório'),
  cardNumber: z.string().min(1, 'Bandeira é obrigatória'),
  limit: z.number().nonnegative('Limite deve ser positivo').optional(),
  dueDay: z.number().min(1).max(31),
  closingDay: z.number().min(1).max(31).optional(),
  logoKey: z.string().optional(),
  photoUrl: z.string().optional(),
});

function transformCard(row: any) {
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
    transactionsCount: Number(row.transactionsCount || 0),
  };
}

export async function GET(request: NextRequest) {
  try {
    const user = await getSessionUser();

    if (!user) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const cards = await queryD1All(
      `SELECT
         cc.id,
         cc.userId,
         cc.name,
         cc.cardNumber,
         cc."limit" as "limit",
         cc.currentBalance,
         cc.dueDay,
         cc.closingDay,
         cc.logoKey,
         cc.photoUrl,
         cc.createdAt,
         cc.updatedAt,
         cc.familyId,
         (SELECT COUNT(*) FROM transactions t WHERE t.creditCardId = cc.id) as transactionsCount
       FROM credit_cards cc
       WHERE cc.userId = ?
       ORDER BY datetime(cc.createdAt) DESC`,
      [user.id]
    );

    return NextResponse.json(cards.map(transformCard));
  } catch (error) {
    console.error('Erro ao buscar cartões (D1):', error);
    return NextResponse.json(
      { error: 'Erro ao buscar cartões' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getSessionUser();

    if (!user) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    await ensureSessionUserExists(user);

    const body = await request.json();
    const validatedData = creditCardSchema.parse(body);

    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    const inserted = await executeD1(
      `INSERT INTO credit_cards (
         id, userId, name, cardNumber, "limit", currentBalance,
         dueDay, closingDay, logoKey, photoUrl, createdAt, updatedAt
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        user.id,
        validatedData.name,
        validatedData.cardNumber,
        validatedData.limit || 0,
        0,
        validatedData.dueDay,
        validatedData.closingDay || validatedData.dueDay,
        validatedData.logoKey || null,
        validatedData.photoUrl || null,
        now,
        now,
      ]
    );

    if (!inserted.success) {
      throw new Error(inserted.error || 'Erro ao criar cartão');
    }

    const row = {
      id,
      userId: user.id,
      name: validatedData.name,
      cardNumber: validatedData.cardNumber,
      limit: validatedData.limit || 0,
      currentBalance: 0,
      dueDay: validatedData.dueDay,
      closingDay: validatedData.closingDay || validatedData.dueDay,
      logoKey: validatedData.logoKey || null,
      photoUrl: validatedData.photoUrl || null,
      createdAt: now,
      updatedAt: now,
      familyId: null,
      transactionsCount: 0,
    };

    return NextResponse.json(transformCard(row), { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Dados inválidos', details: error.errors },
        { status: 400 }
      );
    }

    console.error('Erro ao criar cartão (D1):', error);
    return NextResponse.json(
      { error: 'Erro ao criar cartão', details: error instanceof Error ? error.message : 'Erro desconhecido' },
      { status: 500 }
    );
  }
}
