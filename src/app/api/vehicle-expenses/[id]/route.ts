import { NextRequest, NextResponse } from 'next/server';
import { executeD1, queryD1All, queryD1One } from '@/lib/d1-client';
import { getSessionUser } from '@/lib/api-session';
import { z } from 'zod';

const vehicleExpenseUpdateSchema = z.object({
  vehicleId: z.string().min(1).optional(),
  description: z.string().min(1).optional(),
  amount: z.number().positive().optional(),
  type: z.enum(['fuel', 'maintenance', 'documents', 'insurance', 'other']).optional(),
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
  pricePerLiter: z.number().positive().optional(),
});

function formatExpense(row: any) {
  return {
    id: row.id,
    vehicleId: row.vehicleId,
    description: row.description,
    amount: Number(row.amount || 0),
    expenseType: row.type,
    type: row.type,
    date: row.date,
    odometer: row.odometer ?? undefined,
    fuelType: row.fuelType || undefined,
    quantity: row.quantity ?? undefined,
    liters: row.quantity ?? undefined,
    pricePerLiter: row.pricePerLiter ?? undefined,
    station: row.station || undefined,
    maintenanceType: row.maintenanceType || undefined,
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

async function findExpense(id: string, userId: string) {
  const rows = await queryD1All(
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
     WHERE ve.id = ? AND ve.userId = ?
     LIMIT 1`,
    [id, userId]
  );

  return rows[0] || null;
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
    const vehicleExpense = await findExpense(id, user.id);

    if (!vehicleExpense) {
      return NextResponse.json({ error: 'Despesa não encontrada' }, { status: 404 });
    }

    return NextResponse.json(formatExpense(vehicleExpense));
  } catch (error) {
    console.error('Erro ao buscar despesa (D1):', error);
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

    const existingExpense = await queryD1One(
      `SELECT id, vehicleId
       FROM vehicle_expenses
       WHERE id = ? AND userId = ?
       LIMIT 1`,
      [id, user.id]
    );

    if (!existingExpense) {
      return NextResponse.json({ error: 'Despesa não encontrada' }, { status: 404 });
    }

    if (validatedData.vehicleId) {
      const vehicle = await queryD1One(
        `SELECT id FROM vehicles WHERE id = ? AND userId = ? LIMIT 1`,
        [validatedData.vehicleId, user.id]
      );

      if (!vehicle) {
        return NextResponse.json({ error: 'Veículo não encontrado' }, { status: 404 });
      }
    }

    const sets: string[] = [];
    const values: any[] = [];

    if (validatedData.vehicleId !== undefined) {
      sets.push('vehicleId = ?');
      values.push(validatedData.vehicleId);
    }
    if (validatedData.description !== undefined) {
      sets.push('description = ?');
      values.push(validatedData.description);
    }
    if (validatedData.amount !== undefined) {
      sets.push('amount = ?');
      values.push(validatedData.amount);
    }
    if (validatedData.type !== undefined) {
      sets.push('type = ?');
      values.push(validatedData.type);
    }
    if (validatedData.date !== undefined) {
      sets.push('date = ?');
      values.push(new Date(validatedData.date).toISOString());
    }
    if (validatedData.odometer !== undefined) {
      sets.push('odometer = ?');
      values.push(validatedData.odometer);
    }
    if (validatedData.fuelType !== undefined) {
      sets.push('fuelType = ?');
      values.push(validatedData.fuelType);
    }
    if (validatedData.quantity !== undefined) {
      sets.push('quantity = ?');
      values.push(validatedData.quantity);
    }
    if (validatedData.pricePerLiter !== undefined) {
      sets.push('pricePerLiter = ?');
      values.push(validatedData.pricePerLiter);
    }

    if (sets.length === 0) {
      const unchanged = await findExpense(id, user.id);
      return NextResponse.json(formatExpense(unchanged));
    }

    sets.push('updatedAt = ?');
    values.push(new Date().toISOString());

    const updated = await executeD1(
      `UPDATE vehicle_expenses
       SET ${sets.join(', ')}
       WHERE id = ? AND userId = ?`,
      [...values, id, user.id]
    );

    if (!updated.success) {
      throw new Error(updated.error || 'Erro ao atualizar despesa');
    }

    const vehicleExpense = await findExpense(id, user.id);
    return NextResponse.json(formatExpense(vehicleExpense));
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Dados inválidos', details: error.errors }, { status: 400 });
    }

    console.error('Erro ao atualizar despesa (D1):', error);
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

    const existingExpense = await queryD1One(
      `SELECT id FROM vehicle_expenses WHERE id = ? AND userId = ? LIMIT 1`,
      [id, user.id]
    );

    if (!existingExpense) {
      return NextResponse.json({ error: 'Despesa não encontrada' }, { status: 404 });
    }

    const deleted = await executeD1(
      `DELETE FROM vehicle_expenses WHERE id = ? AND userId = ?`,
      [id, user.id]
    );

    if (!deleted.success) {
      throw new Error(deleted.error || 'Erro ao deletar despesa');
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Erro ao deletar despesa (D1):', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}
