import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/api-session';

const updateActionSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(1000).optional().nullable(),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().nullable(),
  status: z.enum(['pending', 'done', 'skipped']).optional(),
  order: z.number().int().min(0).optional(),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; actionId: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user?.id) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

    const { id, actionId } = await params;

    const action = await prisma.planAction.findFirst({
      where: { id: actionId, planId: id, userId: user.id },
    });
    if (!action) return NextResponse.json({ error: 'Ação não encontrada' }, { status: 404 });

    const body = await request.json();
    const validated = updateActionSchema.parse(body);

    const updated = await prisma.planAction.update({
      where: { id: actionId },
      data: {
        ...(validated.title !== undefined && { title: validated.title }),
        ...(validated.description !== undefined && { description: validated.description }),
        ...(validated.dueDate !== undefined && { dueDate: validated.dueDate }),
        ...(validated.status !== undefined && { status: validated.status }),
        ...(validated.order !== undefined && { order: validated.order }),
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Dados inválidos', details: error.errors }, { status: 400 });
    }
    console.error('Erro ao atualizar ação do plano:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string; actionId: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user?.id) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

    const { id, actionId } = await params;

    const action = await prisma.planAction.findFirst({
      where: { id: actionId, planId: id, userId: user.id },
    });
    if (!action) return NextResponse.json({ error: 'Ação não encontrada' }, { status: 404 });

    await prisma.planAction.delete({ where: { id: actionId } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Erro ao deletar ação do plano:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}
