import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/api-session';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';

const vehicleExpenseUpdateSchema = z.object({
  vehicleId: z.string().min(1).optional(),
  description: z.string().min(1).optional(),
  amount: z.number().positive().optional(),
  type: z.enum(['fuel', 'maintenance', 'documents', 'insurance', 'other']).optional(),
  expenseType: z.enum(['fuel', 'maintenance', 'documents', 'insurance', 'other']).optional(),
  date: z.string().optional(),
  odometer: z.number().int().min(0).optional(),
  fuelType: z
    .enum([
      'gasoline',
      'ethanol',
      'diesel',
      'alcohol',
      'common_gasoline',
      'additive_gasoline',
      'premium_gasoline',
    ])
    .optional(),
  quantity: z.number().positive().optional(),
  liters: z.number().positive().optional(),
  pricePerLiter: z.number().positive().optional(),
  station: z.string().optional(),
  maintenanceType: z.string().optional(),
  fileDataUri: z.string().max(1500000).optional(),
  fileName: z.string().max(255).optional(),
  fileType: z.string().max(150).optional(),
});

async function findExpense(id: string, userId: string) {
  const row = await prisma.vehicleExpense.findFirst({
    where: { id, userId },
    include: { vehicle: { select: { id: true, name: true, brand: true, model: true, licensePlate: true } } },
  });

  if (!row) return null;
  return {
    id: row.id,
    vehicleId: row.vehicleId,
    description: row.description,
    amount: Number(row.amount || 0),
    expenseType: row.type,
    type: row.type,
    date: row.date?.toISOString(),
    odometer: row.odometer ?? undefined,
    fuelType: row.fuelType || undefined,
    quantity: row.quantity ?? undefined,
    liters: row.quantity ?? undefined,
    pricePerLiter: row.pricePerLiter ?? undefined,
    station: row.station || undefined,
    maintenanceType: row.maintenanceType || undefined,
    fileDataUri: row.fileDataUri || undefined,
    fileName: row.fileName || undefined,
    fileType: row.fileType || undefined,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    vehicle: row.vehicle
      ? {
          id: row.vehicle.id,
          name: row.vehicle.name,
          brand: row.vehicle.brand,
          model: row.vehicle.model,
          licensePlate: row.vehicle.licensePlate,
        }
      : undefined,
  };
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { id } = await params;
    const vehicleExpense = await findExpense(id, user.id as string);

    if (!vehicleExpense) {
      return NextResponse.json({ error: 'Despesa não encontrada' }, { status: 404 });
    }

    return NextResponse.json(vehicleExpense);
  } catch (error) {
    console.error('Erro ao buscar despesa:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const validatedData = vehicleExpenseUpdateSchema.parse(body);

    const existingExpense = await prisma.vehicleExpense.findFirst({ where: { id, userId: user.id }, select: { id: true, vehicleId: true } });
    if (!existingExpense) return NextResponse.json({ error: 'Despesa não encontrada' }, { status: 404 });

    if (validatedData.vehicleId) {
      const vehicle = await prisma.vehicle.findFirst({ where: { id: validatedData.vehicleId, userId: user.id }, select: { id: true } });
      if (!vehicle) return NextResponse.json({ error: 'Veículo não encontrado' }, { status: 404 });
    }

    const dataToUpdate: any = {};
    if (validatedData.vehicleId !== undefined) dataToUpdate.vehicleId = validatedData.vehicleId;
    if (validatedData.description !== undefined) dataToUpdate.description = validatedData.description;
    if (validatedData.amount !== undefined) dataToUpdate.amount = validatedData.amount;
    const expenseType = validatedData.expenseType ?? validatedData.type;
    const quantity = validatedData.quantity ?? validatedData.liters;
    if (expenseType !== undefined) dataToUpdate.type = expenseType;
    if (validatedData.date !== undefined) dataToUpdate.date = new Date(validatedData.date);
    if (validatedData.odometer !== undefined) dataToUpdate.odometer = validatedData.odometer;
    if (validatedData.fuelType !== undefined) dataToUpdate.fuelType = validatedData.fuelType;
    if (quantity !== undefined) dataToUpdate.quantity = quantity;
    if (validatedData.pricePerLiter !== undefined) {
      dataToUpdate.pricePerLiter = validatedData.pricePerLiter;
    } else if (expenseType === 'fuel' && quantity && validatedData.amount) {
      dataToUpdate.pricePerLiter = validatedData.amount / quantity;
    }
    if (validatedData.station !== undefined) dataToUpdate.station = validatedData.station || null;
    if (validatedData.maintenanceType !== undefined) {
      dataToUpdate.maintenanceType = validatedData.maintenanceType || null;
    }
    if (validatedData.fileDataUri !== undefined) dataToUpdate.fileDataUri = validatedData.fileDataUri || null;
    if (validatedData.fileName !== undefined) dataToUpdate.fileName = validatedData.fileName || null;
    if (validatedData.fileType !== undefined) dataToUpdate.fileType = validatedData.fileType || null;

    await prisma.vehicleExpense.update({ where: { id }, data: dataToUpdate });

    const vehicleExpense = await findExpense(id, user.id as string);
    return NextResponse.json(vehicleExpense);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Dados inválidos', details: error.errors }, { status: 400 });
    }

    console.error('Erro ao atualizar despesa:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { id } = await params;

    const existingExpense = await prisma.vehicleExpense.findFirst({ where: { id, userId: user.id }, select: { id: true } });
    if (!existingExpense) return NextResponse.json({ error: 'Despesa não encontrada' }, { status: 404 });

    await prisma.vehicleExpense.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Erro ao deletar despesa:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}
