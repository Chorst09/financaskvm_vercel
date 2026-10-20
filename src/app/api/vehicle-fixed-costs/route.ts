import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/api-session';

const createSchema = z.object({
  vehicleId: z.string().min(1),
  costType: z.enum(['ipva', 'licensing', 'financing', 'insurance_annual', 'other']),
  description: z.string().min(1).max(200),
  amount: z.number().positive(),
  referenceYear: z.number().int().min(2000).max(2100).optional().nullable(),
  month: z.string().regex(/^\d{4}-\d{2}$/).optional().nullable(),
  dueDate: z.string().datetime().optional().nullable(),
  paid: z.boolean().optional().default(false),
  notes: z.string().max(500).optional().nullable(),
});

export async function GET(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user?.id) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

    const vehicleId = new URL(request.url).searchParams.get('vehicleId');
    const where: any = { userId: user.id };
    if (vehicleId) where.vehicleId = vehicleId;

    const costs = await prisma.vehicleFixedCost.findMany({
      where,
      orderBy: [{ referenceYear: 'desc' }, { createdAt: 'desc' }],
    });

    return NextResponse.json(costs);
  } catch (error) {
    console.error('Erro ao buscar custos fixos:', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user?.id) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

    const body = await request.json();
    const validated = createSchema.parse(body);

    const vehicle = await prisma.vehicle.findFirst({ where: { id: validated.vehicleId, userId: user.id } });
    if (!vehicle) return NextResponse.json({ error: 'Veículo não encontrado' }, { status: 404 });

    const cost = await prisma.vehicleFixedCost.create({
      data: {
        userId: user.id,
        vehicleId: validated.vehicleId,
        costType: validated.costType,
        description: validated.description,
        amount: validated.amount,
        referenceYear: validated.referenceYear ?? null,
        month: validated.month ?? null,
        dueDate: validated.dueDate ? new Date(validated.dueDate) : null,
        paid: validated.paid ?? false,
        notes: validated.notes ?? null,
      },
    });

    return NextResponse.json(cost, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Dados inválidos', details: error.errors }, { status: 400 });
    }
    console.error('Erro ao criar custo fixo:', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}
