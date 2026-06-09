import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/api-session';
import { z } from 'zod';

const vehicleExpenseCreateSchema = z.object({
  vehicleId: z.string().min(1, 'Veículo é obrigatório'),
  description: z.string().min(1, 'Descrição é obrigatória'),
  amount: z.number().positive('Valor deve ser positivo'),
  expenseType: z.enum(['fuel', 'maintenance', 'documents', 'insurance', 'other']),
  date: z.string(),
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
  pricePerLiter: z.number().positive().optional(),
  liters: z.number().positive().optional(),
  station: z.string().optional(),
  maintenanceType: z.string().optional(),
  fileDataUri: z.string().max(1500000).optional(),
  fileName: z.string().max(255).optional(),
  fileType: z.string().max(150).optional(),
});

function formatExpense(row: any) {
  return {
    id: row.id,
    vehicleId: row.vehicleId,
    description: row.description,
    amount: Number(row.amount || 0),
    expenseType: row.type,
    date: row.date instanceof Date ? row.date.toISOString() : row.date,
    odometer: row.odometer ?? undefined,
    fuelType: row.fuelType || undefined,
    liters: row.quantity ?? undefined,
    pricePerLiter: row.pricePerLiter ?? undefined,
    station: row.station || undefined,
    maintenanceType: row.maintenanceType || undefined,
    fileDataUri: row.fileDataUri || undefined,
    fileName: row.fileName || undefined,
    fileType: row.fileType || undefined,
    type: row.type,
    quantity: row.quantity,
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

export async function GET(request: NextRequest) {
  try {
    const user = await getSessionUser();

    if (!user?.id) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const vehicleId = searchParams.get('vehicleId');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const where: any = { userId: user.id };

    if (vehicleId) where.vehicleId = vehicleId;
    if (startDate || endDate) {
      where.date = {};
      if (startDate) where.date.gte = new Date(startDate);
      if (endDate) where.date.lte = new Date(endDate);
    }

    const expenses = await prisma.vehicleExpense.findMany({
      where,
      include: { vehicle: { select: { id: true, name: true, brand: true, model: true, licensePlate: true } } },
      orderBy: { date: 'desc' },
    });

    return NextResponse.json(expenses.map(formatExpense));
  } catch (error) {
    console.error('Erro ao buscar despesas de veículos (D1):', error);
    return NextResponse.json(
      {
        error: 'Erro ao buscar despesas de veículos',
        details: error instanceof Error ? error.message : 'Erro desconhecido',
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getSessionUser();

    if (!user?.id) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = vehicleExpenseCreateSchema.parse(body);

    let pricePerLiter = validatedData.pricePerLiter;
    const quantity = validatedData.quantity || validatedData.liters;

    if (validatedData.expenseType === 'fuel' && !pricePerLiter && quantity && quantity > 0) {
      pricePerLiter = validatedData.amount / quantity;
    }

    const vehicle = await prisma.vehicle.findFirst({ where: { id: validatedData.vehicleId, userId: user.id } });
    if (!vehicle) return NextResponse.json({ error: 'Veículo não encontrado' }, { status: 404 });

    const created = await prisma.vehicleExpense.create({
      data: {
        userId: user.id,
        vehicleId: validatedData.vehicleId,
        description: validatedData.description,
        amount: validatedData.amount,
        type: validatedData.expenseType,
        date: new Date(validatedData.date),
        odometer: validatedData.odometer ?? null,
        fuelType: validatedData.fuelType ?? null,
        quantity: quantity ?? null,
        pricePerLiter: pricePerLiter ?? null,
        station: validatedData.station ?? null,
        maintenanceType: validatedData.maintenanceType ?? null,
        fileDataUri: validatedData.fileDataUri ?? null,
        fileName: validatedData.fileName ?? null,
        fileType: validatedData.fileType ?? null,
      },
      include: { vehicle: { select: { id: true, name: true, brand: true, model: true, licensePlate: true } } },
    });

    return NextResponse.json(formatExpense(created), { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          error: 'Dados inválidos',
          details: error.errors,
        },
        { status: 400 }
      );
    }

    console.error('Erro ao criar despesa de veículo:', error);
    return NextResponse.json(
      {
        error: 'Erro ao criar despesa de veículo',
        details: error instanceof Error ? error.message : 'Erro desconhecido',
      },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user?.id) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    }

    const vehicleId = new URL(request.url).searchParams.get('vehicleId');
    if (!vehicleId) {
      return NextResponse.json({ error: 'Veículo é obrigatório' }, { status: 400 });
    }

    const result = await prisma.vehicleExpense.deleteMany({
      where: { userId: user.id, vehicleId },
    });

    return NextResponse.json({ success: true, deleted: result.count });
  } catch (error) {
    console.error('Erro ao excluir despesas do veículo:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}
