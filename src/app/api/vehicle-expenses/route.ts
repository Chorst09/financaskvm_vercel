import { NextRequest, NextResponse } from 'next/server';
import { executeD1, queryD1All, queryD1One } from '@/lib/d1-client';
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
});

function formatExpense(row: any) {
  return {
    id: row.id,
    vehicleId: row.vehicleId,
    description: row.description,
    amount: Number(row.amount || 0),
    expenseType: row.type,
    date: row.date,
    odometer: row.odometer ?? undefined,
    fuelType: row.fuelType || undefined,
    liters: row.quantity ?? undefined,
    pricePerLiter: row.pricePerLiter ?? undefined,
    station: row.station || undefined,
    maintenanceType: row.maintenanceType || undefined,
    type: row.type,
    quantity: row.quantity,
    vehicle: row.vehicle_id
      ? {
          id: row.vehicle_id,
          name: row.vehicle_name,
          brand: row.vehicle_brand,
          model: row.vehicle_model,
          licensePlate: row.vehicle_licensePlate,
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

    const expenses = await queryD1All(
      `SELECT
         ve.id,
         ve.userId,
         ve.vehicleId,
         ve.description,
         ve.amount,
         ve.type,
         ve.date,
         ve.odometer,
         ve.fuelType,
         ve.quantity,
         ve.pricePerLiter,
         ve.station,
         ve.maintenanceType,
         ve.createdAt,
         ve.updatedAt,
         v.id as vehicle_id,
         v.name as vehicle_name,
         v.brand as vehicle_brand,
         v.model as vehicle_model,
         v.licensePlate as vehicle_licensePlate
       FROM vehicle_expenses ve
       LEFT JOIN vehicles v ON v.id = ve.vehicleId
       WHERE ve.userId = ?
       ORDER BY datetime(ve.date) DESC`,
      [user.id]
    );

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

    const vehicle = await queryD1One(
      `SELECT id, name, brand, model, licensePlate
       FROM vehicles
       WHERE id = ? AND userId = ?
       LIMIT 1`,
      [validatedData.vehicleId, user.id]
    );

    if (!vehicle) {
      return NextResponse.json({ error: 'Veículo não encontrado' }, { status: 404 });
    }

    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    const inserted = await executeD1(
      `INSERT INTO vehicle_expenses (
         id, userId, vehicleId, description, amount, type, date,
         odometer, fuelType, quantity, pricePerLiter, station,
         maintenanceType, createdAt, updatedAt
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        user.id,
        validatedData.vehicleId,
        validatedData.description,
        validatedData.amount,
        validatedData.expenseType,
        new Date(validatedData.date).toISOString(),
        validatedData.odometer ?? null,
        validatedData.fuelType ?? null,
        quantity ?? null,
        pricePerLiter ?? null,
        validatedData.station ?? null,
        validatedData.maintenanceType ?? null,
        now,
        now,
      ]
    );

    if (!inserted.success) {
      throw new Error(inserted.error || 'Erro ao criar despesa');
    }

    return NextResponse.json(
      formatExpense({
        id,
        vehicleId: validatedData.vehicleId,
        description: validatedData.description,
        amount: validatedData.amount,
        type: validatedData.expenseType,
        date: new Date(validatedData.date).toISOString(),
        odometer: validatedData.odometer ?? null,
        fuelType: validatedData.fuelType ?? null,
        quantity: quantity ?? null,
        pricePerLiter: pricePerLiter ?? null,
        station: validatedData.station ?? null,
        maintenanceType: validatedData.maintenanceType ?? null,
        vehicle_id: vehicle.id,
        vehicle_name: vehicle.name,
        vehicle_brand: vehicle.brand,
        vehicle_model: vehicle.model,
        vehicle_licensePlate: vehicle.licensePlate,
      }),
      { status: 201 }
    );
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

    console.error('Erro ao criar despesa de veículo (D1):', error);
    return NextResponse.json(
      {
        error: 'Erro ao criar despesa de veículo',
        details: error instanceof Error ? error.message : 'Erro desconhecido',
      },
      { status: 500 }
    );
  }
}
