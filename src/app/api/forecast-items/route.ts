import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/api-session';
import { z } from 'zod';

const forecastSchema = z.object({
  id: z.string().min(1).optional(),
  description: z.string().min(1, 'Descrição é obrigatória'),
  amount: z.number(),
  type: z.enum(['income', 'expense']),
  category: z.string().optional(),
  date: z.string().datetime(),
  dueDate: z.string().datetime().optional().nullable(),
  creditCardId: z.string().optional().nullable(),
  bankAccountId: z.string().optional().nullable(),
  explicitBankName: z.string().optional().nullable(),
  isFixed: z.boolean().default(false),
  installmentId: z.string().optional().nullable(),
  currentInstallment: z.number().optional().nullable(),
  totalInstallments: z.number().optional().nullable(),
});

export async function GET(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

    const search = request.nextUrl.searchParams;
    const startDate = search.get('startDate');
    const endDate = search.get('endDate');
    const date = {
      ...(startDate ? { gte: new Date(startDate) } : {}),
      ...(endDate ? { lte: new Date(endDate) } : {}),
    };
    if (Object.values(date).some(value => Number.isNaN(value.getTime()))) {
      return NextResponse.json({ error: 'Periodo invalido' }, { status: 400 });
    }
    const items = await prisma.forecastItem.findMany({
      where: { userId: user.id, ...(startDate || endDate ? { date } : {}) },
      orderBy: { date: 'desc' },
    });

    return NextResponse.json(items);
  } catch (error) {
    console.error('Erro ao buscar forecast items:', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

    const body = await request.json();
    const data = forecastSchema.parse(body);

    const item = await prisma.forecastItem.create({
      data: {
        ...(data.id ? { id: data.id } : {}),
        userId: user.id,
        description: data.description,
        amount: data.amount,
        type: data.type,
        category: data.category || 'Outros',
        date: new Date(data.date),
        dueDate: data.dueDate ? new Date(data.dueDate) : null,
        creditCardId: data.creditCardId,
        bankAccountId: data.bankAccountId,
        explicitBankName: data.explicitBankName,
        isFixed: data.isFixed,
        installmentId: data.installmentId,
        currentInstallment: data.currentInstallment,
        totalInstallments: data.totalInstallments,
      },
    });

    return NextResponse.json(item, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Dados inválidos', details: error.errors }, { status: 400 });
    }
    console.error('Erro ao criar forecast item:', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}
