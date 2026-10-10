import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/api-session';

const createActionSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(1000).optional(),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().nullable(),
  order: z.number().int().min(0).optional().default(0),
});

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user?.id) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

    const { id } = await params;
    const plan = await prisma.financialPlan.findFirst({ where: { id, userId: user.id } });
    if (!plan) return NextResponse.json({ error: 'Plano não encontrado' }, { status: 404 });

    const actions = await prisma.planAction.findMany({
      where: { planId: id, userId: user.id },
      orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
    });

    return NextResponse.json(actions);
  } catch (error) {
    console.error('Erro ao buscar ações do plano:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user?.id) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

    const { id } = await params;
    const plan = await prisma.financialPlan.findFirst({ where: { id, userId: user.id } });
    if (!plan) return NextResponse.json({ error: 'Plano não encontrado' }, { status: 404 });

    const body = await request.json();
    const validated = createActionSchema.parse(body);

    const action = await prisma.planAction.create({
      data: {
        planId: id,
        userId: user.id,
        title: validated.title,
        description: validated.description ?? null,
        dueDate: validated.dueDate ?? null,
        order: validated.order,
        status: 'pending',
      },
    });

    return NextResponse.json(action, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Dados inválidos', details: error.errors }, { status: 400 });
    }
    console.error('Erro ao criar ação do plano:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}
