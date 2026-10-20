import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/api-session';

const updateSchema = z.object({
  costType: z.enum(['ipva', 'licensing', 'financing', 'insurance_annual', 'other']).optional(),
  description: z.string().min(1).max(200).optional(),
  amount: z.number().positive().optional(),
  referenceYear: z.number().int().min(2000).max(2100).optional().nullable(),
  month: z.string().regex(/^\d{4}-\d{2}$/).optional().nullable(),
  dueDate: z.string().datetime().optional().nullable(),
  paid: z.boolean().optional(),
  notes: z.string().max(500).optional().nullable(),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user?.id) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

    const { id } = await params;
    const existing = await prisma.vehicleFixedCost.findFirst({ where: { id, userId: user.id } });
    if (!existing) return NextResponse.json({ error: 'Custo não encontrado' }, { status: 404 });

    const body = await request.json();
    const validated = updateSchema.parse(body);

    const updated = await prisma.vehicleFixedCost.update({
      where: { id },
      data: {
        ...(validated.costType !== undefined && { costType: validated.costType }),
        ...(validated.description !== undefined && { description: validated.description }),
        ...(validated.amount !== undefined && { amount: validated.amount }),
        ...(validated.referenceYear !== undefined && { referenceYear: validated.referenceYear }),
        ...(validated.month !== undefined && { month: validated.month }),
        ...(validated.dueDate !== undefined && { dueDate: validated.dueDate ? new Date(validated.dueDate) : null }),
        ...(validated.paid !== undefined && { paid: validated.paid }),
        ...(validated.notes !== undefined && { notes: validated.notes }),
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Dados inválidos', details: error.errors }, { status: 400 });
    }
    console.error('Erro ao atualizar custo fixo:', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user?.id) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

    const { id } = await params;
    const existing = await prisma.vehicleFixedCost.findFirst({ where: { id, userId: user.id } });
    if (!existing) return NextResponse.json({ error: 'Custo não encontrado' }, { status: 404 });

    await prisma.vehicleFixedCost.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Erro ao deletar custo fixo:', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}
