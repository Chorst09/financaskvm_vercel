import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { z } from 'zod';

import { authOptions } from '@/lib/auth-unified';
import { executeD1, queryD1All, queryD1One } from '@/lib/d1-client';

const scheduledMaintenanceUpdateSchema = z.object({
  vehicleId: z.string().min(1).optional(),
  title: z.string().min(1).optional(),
  description: z.string().optional(),
  date: z.string().optional(),
  type: z.enum(['maintenance', 'inspection', 'insurance']).optional(),
  isCompleted: z.boolean().optional(),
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

async function fetchMaintenance(id: string, userId: string) {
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
     WHERE sm.id = ? AND sm.userId = ?
     LIMIT 1`,
    [id, userId]
  );

  return rows[0] ? mapMaintenance(rows[0]) : null;
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { id } = await params;
    const scheduledMaintenance = await fetchMaintenance(id, session.user.id);
    if (!scheduledMaintenance) {
      return NextResponse.json({ error: 'Manutenção não encontrada' }, { status: 404 });
    }

    return NextResponse.json(scheduledMaintenance);
  } catch (error) {
    console.error('Erro ao buscar manutenção (D1):', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const validatedData = scheduledMaintenanceUpdateSchema.parse(body);

    const existingMaintenance = await fetchMaintenance(id, session.user.id);
    if (!existingMaintenance) {
      return NextResponse.json({ error: 'Manutenção não encontrada' }, { status: 404 });
    }

    if (validatedData.vehicleId) {
      const vehicle = await queryD1One(
        `SELECT id FROM vehicles WHERE id = ? AND userId = ? LIMIT 1`,
        [validatedData.vehicleId, session.user.id]
      );

      if (!vehicle) {
        return NextResponse.json({ error: 'Veículo não encontrado' }, { status: 404 });
      }
    }

    const fields: string[] = [];
    const values: any[] = [];

    if (validatedData.vehicleId !== undefined) {
      fields.push('vehicleId = ?');
      values.push(validatedData.vehicleId);
    }
    if (validatedData.title !== undefined) {
      fields.push('title = ?');
      values.push(validatedData.title);
    }
    if (validatedData.description !== undefined) {
      fields.push('description = ?');
      values.push(validatedData.description);
    }
    if (validatedData.date !== undefined) {
      fields.push('date = ?');
      values.push(new Date(validatedData.date).toISOString());
    }
    if (validatedData.type !== undefined) {
      fields.push('type = ?');
      values.push(validatedData.type);
    }
    if (validatedData.isCompleted !== undefined) {
      fields.push('isCompleted = ?');
      values.push(validatedData.isCompleted ? 1 : 0);
    }

    if (fields.length === 0) {
      return NextResponse.json({ error: 'Nenhum campo para atualizar' }, { status: 400 });
    }

    fields.push('updatedAt = ?');
    values.push(new Date().toISOString());
    values.push(id);
    values.push(session.user.id);

    const updated = await executeD1(
      `UPDATE scheduled_maintenances
       SET ${fields.join(', ')}
       WHERE id = ? AND userId = ?`,
      values
    );

    if (!updated.success) {
      throw new Error(updated.error || 'Erro ao atualizar manutenção');
    }

    const scheduledMaintenance = await fetchMaintenance(id, session.user.id);

    return NextResponse.json(scheduledMaintenance);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Dados inválidos', details: error.errors }, { status: 400 });
    }
    console.error('Erro ao atualizar manutenção (D1):', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { id } = await params;
    const existingMaintenance = await fetchMaintenance(id, session.user.id);
    if (!existingMaintenance) {
      return NextResponse.json({ error: 'Manutenção não encontrada' }, { status: 404 });
    }

    const deleted = await executeD1(
      `DELETE FROM scheduled_maintenances WHERE id = ? AND userId = ?`,
      [id, session.user.id]
    );

    if (!deleted.success) {
      throw new Error(deleted.error || 'Erro ao deletar manutenção');
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Erro ao deletar manutenção (D1):', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}
