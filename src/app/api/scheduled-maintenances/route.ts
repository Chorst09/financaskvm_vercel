import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { z } from 'zod';

import { authOptions } from '@/lib/auth-unified';
import { executeD1, queryD1All, queryD1One } from '@/lib/d1-client';

const scheduledMaintenanceSchema = z.object({
  vehicleId: z.string().min(1),
  title: z.string().min(1),
  description: z.string().optional(),
  date: z.string(),
  type: z.enum(['maintenance', 'inspection', 'insurance']),
  isCompleted: z.boolean().optional().default(false),
});

function mapMaintenance(row: any) {
  return {
    id: row.id,
    userId: row.userId,
    vehicleId: row.vehicleId,
    title: row.title,
    description: row.description,
    date: row.date,
    type: row.type,
    isCompleted: Boolean(row.isCompleted),
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    familyId: row.familyId ?? null,
    vehicle: row.vehicle_id
      ? {
          id: row.vehicle_id,
          name: row.vehicle_name,
          brand: row.vehicle_brand,
          model: row.vehicle_model,
          licensePlate: row.vehicle_licensePlate,
        }
      : null,
  };
}

async function fetchMaintenances(userId: string, extraWhere = '', params: any[] = []) {
  const rows = await queryD1All(
    `SELECT
       sm.id,
       sm.userId,
       sm.vehicleId,
       sm.title,
       sm.description,
       sm.date,
       sm.type,
       sm.isCompleted,
       sm.createdAt,
       sm.updatedAt,
       sm.familyId,
       v.id as vehicle_id,
       v.name as vehicle_name,
       v.brand as vehicle_brand,
       v.model as vehicle_model,
       v.licensePlate as vehicle_licensePlate
     FROM scheduled_maintenances sm
     LEFT JOIN vehicles v ON v.id = sm.vehicleId
     WHERE sm.userId = ? ${extraWhere}
     ORDER BY datetime(sm.date) ASC`,
    [userId, ...params]
  );

  return rows.map(mapMaintenance);
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const vehicleId = searchParams.get('vehicleId');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const isCompleted = searchParams.get('isCompleted');

    const filters: string[] = [];
    const params: any[] = [];

    if (vehicleId) {
      filters.push('AND sm.vehicleId = ?');
      params.push(vehicleId);
    }

    if (startDate && endDate) {
      filters.push('AND datetime(sm.date) >= datetime(?) AND datetime(sm.date) <= datetime(?)');
      params.push(new Date(startDate).toISOString(), new Date(endDate).toISOString());
    }

    if (isCompleted !== null) {
      filters.push('AND sm.isCompleted = ?');
      params.push(isCompleted === 'true' ? 1 : 0);
    }

    const scheduledMaintenances = await fetchMaintenances(session.user.id, filters.join(' '), params);

    return NextResponse.json(scheduledMaintenances);
  } catch (error) {
    console.error('Erro ao buscar manutenções agendadas (D1):', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = scheduledMaintenanceSchema.parse(body);

    const vehicle = await queryD1One(
      `SELECT id FROM vehicles WHERE id = ? AND userId = ? LIMIT 1`,
      [validatedData.vehicleId, session.user.id]
    );

    if (!vehicle) {
      return NextResponse.json({ error: 'Veículo não encontrado' }, { status: 404 });
    }

    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    const inserted = await executeD1(
      `INSERT INTO scheduled_maintenances (
         id, userId, vehicleId, title, description, date, type, isCompleted, createdAt, updatedAt
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        session.user.id,
        validatedData.vehicleId,
        validatedData.title,
        validatedData.description ?? null,
        new Date(validatedData.date).toISOString(),
        validatedData.type,
        validatedData.isCompleted ? 1 : 0,
        now,
        now,
      ]
    );

    if (!inserted.success) {
      throw new Error(inserted.error || 'Erro ao criar manutenção');
    }

    const scheduledMaintenance = (await fetchMaintenances(session.user.id, 'AND sm.id = ?', [id]))[0];

    return NextResponse.json(scheduledMaintenance, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Dados inválidos', details: error.errors }, { status: 400 });
    }
    console.error('Erro ao criar manutenção agendada (D1):', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}
