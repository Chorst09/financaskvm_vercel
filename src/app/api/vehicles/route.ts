import { NextRequest, NextResponse } from 'next/server';
import { executeD1, queryD1All } from '@/lib/d1-client';
import { ensureSessionUserExists, getSessionUser } from '@/lib/api-session';
import { z } from 'zod';

const createVehicleSchema = z.object({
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
  photoUrl: z.string().optional(),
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

export async function GET(request: NextRequest) {
  try {
    const user = await getSessionUser();

    if (!user) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    }

    const vehicles = await queryD1All(
      `SELECT id, userId, name, brand, model, year, licensePlate, plate, color,
              purchaseOdometer, photoUrl, logoKey, createdAt, updatedAt
       FROM vehicles
       WHERE userId = ?
       ORDER BY name ASC`,
      [user.id]
    );

    return NextResponse.json(vehicles.map(formatVehicle));
  } catch (error) {
    console.error('Erro ao buscar veículos (D1):', error);
    return NextResponse.json(
      {
        error: 'Erro ao buscar veículos',
        details: error instanceof Error ? error.message : 'Erro desconhecido',
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getSessionUser();

    if (!user) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    }

    await ensureSessionUserExists(user);

    const body = await request.json();
    const validatedData = createVehicleSchema.parse(body);

    const finalPlate =
      (validatedData.plate || validatedData.licensePlate || '').trim() ||
      `TEMP-${Date.now()}`;

    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    const inserted = await executeD1(
      `INSERT INTO vehicles (
         id, userId, name, brand, model, year, licensePlate, plate, color,
         purchaseOdometer, photoUrl, logoKey, createdAt, updatedAt
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        user.id,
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
        now,
        now,
      ]
    );

    if (!inserted.success) {
      throw new Error(inserted.error || 'Erro ao criar veículo');
    }

    return NextResponse.json(
      formatVehicle({
        id,
        name: validatedData.name,
        brand: validatedData.brand,
        model: validatedData.model,
        year: validatedData.year,
        licensePlate: finalPlate,
        plate: finalPlate,
        color: validatedData.color || null,
        purchaseOdometer: validatedData.purchaseOdometer ?? null,
        photoUrl: validatedData.photoUrl || null,
        logoKey: validatedData.logoKey || null,
      }),
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Dados inválidos', details: error.errors },
        { status: 400 }
      );
    }

    console.error('Erro ao criar veículo (D1):', error);
    return NextResponse.json(
      {
        error: 'Erro ao criar veículo',
        details: error instanceof Error ? error.message : 'Erro desconhecido',
      },
      { status: 500 }
    );
  }
}
