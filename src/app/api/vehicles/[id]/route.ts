import { NextRequest, NextResponse } from 'next/server';
import { executeD1, queryD1One } from '@/lib/d1-client';
import { getSessionUser } from '@/lib/api-session';
import { z } from 'zod';

const vehicleSchema = z.object({
  name: z.string().min(1),
  brand: z.string().min(1),
  model: z.string().min(1),
  year: z.coerce.number().int().min(1900).max(new Date().getFullYear() + 1),
  plate: z.string().optional(),
  licensePlate: z.string().optional(),
  color: z.string().optional(),
  purchaseOdometer: z.preprocess(
    (value) => (value === '' || value === null || value === undefined ? undefined : value),
    z.coerce.number().int().min(0).optional()
  ),
  photoUrl: z.string().max(2000000).optional(),
  logoKey: z.string().optional(),
});

function formatVehicle(row: any) {
  return {
    id: row.id,
    name: row.name,
    brand: row.brand,
    model: row.model,
    year: Number(row.year),
    plate: row.plate || row.licensePlate,
    color: row.color || undefined,
    purchaseOdometer: row.purchaseOdometer ?? undefined,
    photoUrl: row.photoUrl || undefined,
    logoKey: row.logoKey || undefined,
  };
}

async function findVehicle(id: string, userId: string) {
  return queryD1One(
    `SELECT id, userId, name, brand, model, year, licensePlate, plate, color,
            purchaseOdometer, photoUrl, logoKey, createdAt, updatedAt
     FROM vehicles
     WHERE id = ? AND userId = ?
     LIMIT 1`,
    [id, userId]
  );
}

async function hasDuplicatePlate(userId: string, plate: string, excludeId: string) {
  const duplicate = await queryD1One(
    `SELECT id
     FROM vehicles
     WHERE userId = ?
       AND (licensePlate = ? OR plate = ?)
       AND id <> ?
     LIMIT 1`,
    [userId, plate, plate, excludeId]
  );

  return Boolean(duplicate);
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();

    if (!user?.id) {
      return NextResponse.json(
        { error: 'Não autorizado', message: 'Você precisa estar logado para atualizar veículos' },
        { status: 401 }
      );
    }

    const { id } = await params;
    const body = await request.json();
    const validatedData = vehicleSchema.parse(body);

    const existingVehicle = await findVehicle(id, user.id);

    if (!existingVehicle) {
      return NextResponse.json({ error: 'Veículo não encontrado' }, { status: 404 });
    }

    const plateToCheck = (validatedData.plate || validatedData.licensePlate || '').trim();
    if (plateToCheck && (await hasDuplicatePlate(user.id, plateToCheck, id))) {
      return NextResponse.json({ error: 'Já existe outro veículo com esta placa' }, { status: 400 });
    }

    const finalPlate = plateToCheck || existingVehicle.licensePlate || existingVehicle.plate || `TEMP-${Date.now()}`;

    const updated = await executeD1(
      `UPDATE vehicles
       SET name = ?, brand = ?, model = ?, year = ?, plate = ?, licensePlate = ?,
           color = ?, purchaseOdometer = ?, photoUrl = ?, logoKey = ?, updatedAt = ?
       WHERE id = ? AND userId = ?`,
      [
        validatedData.name,
        validatedData.brand,
        validatedData.model,
        validatedData.year,
        finalPlate,
        finalPlate,
        validatedData.color || null,
        validatedData.purchaseOdometer ?? null,
        validatedData.photoUrl || null,
        validatedData.logoKey || null,
        new Date().toISOString(),
        id,
        user.id,
      ]
    );

    if (!updated.success) {
      throw new Error(updated.error || 'Erro ao atualizar veículo');
    }

    const vehicle = await findVehicle(id, user.id);
    return NextResponse.json(formatVehicle(vehicle));
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Dados inválidos', details: error.errors }, { status: 400 });
    }

    console.error('Erro ao atualizar veículo (D1):', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();

    if (!user?.id) {
      return NextResponse.json(
        { error: 'Não autorizado', message: 'Você precisa estar logado para atualizar veículos' },
        { status: 401 }
      );
    }

    const { id } = await params;
    const body = await request.json();

    const existingVehicle = await findVehicle(id, user.id);

    if (!existingVehicle) {
      return NextResponse.json({ error: 'Veículo não encontrado' }, { status: 404 });
    }

    const sets: string[] = [];
    const values: any[] = [];
    const allowedFields = [
      'name',
      'brand',
      'model',
      'year',
      'color',
      'purchaseOdometer',
      'photoUrl',
      'logoKey',
    ];

    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(body, field)) {
        sets.push(`${field} = ?`);
        values.push(body[field] ?? null);
      }
    }

    if (sets.length === 0) {
      return NextResponse.json(formatVehicle(existingVehicle));
    }

    // Mantém plate/licensePlate espelhados
    const bodyPlate = body.plate || body.licensePlate;
    if (bodyPlate) {
      sets.push('plate = ?');
      values.push(bodyPlate);
      sets.push('licensePlate = ?');
      values.push(bodyPlate);
    }

    sets.push('updatedAt = ?');
    values.push(new Date().toISOString());

    const updated = await executeD1(
      `UPDATE vehicles
       SET ${sets.join(', ')}
       WHERE id = ? AND userId = ?`,
      [...values, id, user.id]
    );

    if (!updated.success) {
      throw new Error(updated.error || 'Erro ao atualizar veículo');
    }

    const vehicle = await findVehicle(id, user.id);
    return NextResponse.json(formatVehicle(vehicle));
  } catch (error) {
    console.error('Erro ao atualizar veículo parcialmente (D1):', error);
    return NextResponse.json(
      {
        error: 'Erro ao atualizar veículo',
        details: error instanceof Error ? error.message : 'Erro desconhecido',
      },
      { status: 500 }
    );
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

    const existingVehicle = await findVehicle(id, user.id);

    if (!existingVehicle) {
      return NextResponse.json({ error: 'Veículo não encontrado' }, { status: 404 });
    }

    const deleted = await executeD1(
      `DELETE FROM vehicles WHERE id = ? AND userId = ?`,
      [id, user.id]
    );

    if (!deleted.success) {
      throw new Error(deleted.error || 'Erro ao excluir veículo');
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Erro ao excluir veículo (D1):', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}
