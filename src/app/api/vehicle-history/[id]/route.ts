import { NextRequest, NextResponse } from 'next/server';
import { executeD1, queryD1All, queryD1One } from '@/lib/d1-client';
import { getSessionUser } from '@/lib/api-session';
import { z } from 'zod';

const vehicleHistoryUpdateSchema = z.object({
  eventType: z.enum(['purchase', 'first_review', 'review', 'maintenance', 'other']).optional(),
  title: z.string().min(1).optional(),
  description: z.string().optional(),
  date: z.string().optional(),
  odometer: z.number().int().min(0).optional(),
  amount: z.number().min(0).optional(),
  location: z.string().optional(),
  fileDataUri: z.string().optional(),
  fileName: z.string().optional(),
  fileType: z.string().optional(),
});

async function ensureVehicleHistoryTable() {
  await executeD1(
    `CREATE TABLE IF NOT EXISTS vehicle_history (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      vehicleId TEXT NOT NULL,
      eventType TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      eventDate TEXT NOT NULL,
      odometer INTEGER,
      amount REAL,
      location TEXT,
      fileDataUri TEXT,
      fileName TEXT,
      fileType TEXT,
      createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
      updatedAt TEXT DEFAULT CURRENT_TIMESTAMP,
      familyId TEXT,
      FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (vehicleId) REFERENCES vehicles(id) ON DELETE CASCADE,
      FOREIGN KEY (familyId) REFERENCES families(id) ON DELETE CASCADE
    )`
  );

  await executeD1(
    `CREATE INDEX IF NOT EXISTS idx_vehicle_history_user_vehicle_date
     ON vehicle_history(userId, vehicleId, eventDate DESC)`
  );

  const addColumnIfMissing = async (columnSql: string) => {
    const result = await executeD1(`ALTER TABLE vehicle_history ADD COLUMN ${columnSql}`);
    if (!result.success && !String(result.error || '').toLowerCase().includes('duplicate column name')) {
      throw new Error(result.error || 'Erro ao ajustar schema de vehicle_history');
    }
  };

  await addColumnIfMissing('fileDataUri TEXT');
  await addColumnIfMissing('fileName TEXT');
  await addColumnIfMissing('fileType TEXT');
}

function formatHistoryEntry(row: any) {
  return {
    id: row.id,
    vehicleId: row.vehicleId,
    eventType: row.eventType,
    title: row.title,
    description: row.description || undefined,
    date: row.eventDate,
    odometer: row.odometer ?? undefined,
    amount: row.amount === null || row.amount === undefined ? undefined : Number(row.amount),
    location: row.location || undefined,
    fileDataUri: row.fileDataUri || undefined,
    fileName: row.fileName || undefined,
    fileType: row.fileType || undefined,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

async function findHistoryEntry(id: string, userId: string) {
  const rows = await queryD1All(
    `SELECT id, userId, vehicleId, eventType, title, description, eventDate, odometer, amount, location, fileDataUri, fileName, fileType, createdAt, updatedAt
     FROM vehicle_history
     WHERE id = ? AND userId = ?
     LIMIT 1`,
    [id, userId]
  );

  return rows[0] || null;
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    await ensureVehicleHistoryTable();

    const { id } = await params;
    const historyEntry = await findHistoryEntry(id, user.id);

    if (!historyEntry) {
      return NextResponse.json({ error: 'Registro não encontrado' }, { status: 404 });
    }

    return NextResponse.json(formatHistoryEntry(historyEntry));
  } catch (error) {
    console.error('Erro ao buscar histórico de veículo (D1):', error);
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

    await ensureVehicleHistoryTable();

    const { id } = await params;
    const body = await request.json();
    const validatedData = vehicleHistoryUpdateSchema.parse(body);

    const existingHistory = await findHistoryEntry(id, user.id);
    if (!existingHistory) {
      return NextResponse.json({ error: 'Registro não encontrado' }, { status: 404 });
    }

    const fields: string[] = [];
    const values: any[] = [];

    if (validatedData.eventType !== undefined) {
      fields.push('eventType = ?');
      values.push(validatedData.eventType);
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
      fields.push('eventDate = ?');
      values.push(new Date(validatedData.date).toISOString());
    }
    if (validatedData.odometer !== undefined) {
      fields.push('odometer = ?');
      values.push(validatedData.odometer);
    }
    if (validatedData.amount !== undefined) {
      fields.push('amount = ?');
      values.push(validatedData.amount);
    }
    if (validatedData.location !== undefined) {
      fields.push('location = ?');
      values.push(validatedData.location);
    }
    if (validatedData.fileDataUri !== undefined) {
      fields.push('fileDataUri = ?');
      values.push(validatedData.fileDataUri);
    }
    if (validatedData.fileName !== undefined) {
      fields.push('fileName = ?');
      values.push(validatedData.fileName);
    }
    if (validatedData.fileType !== undefined) {
      fields.push('fileType = ?');
      values.push(validatedData.fileType);
    }

    if (fields.length === 0) {
      return NextResponse.json(formatHistoryEntry(existingHistory));
    }

    fields.push('updatedAt = ?');
    values.push(new Date().toISOString());

    const updated = await executeD1(
      `UPDATE vehicle_history
       SET ${fields.join(', ')}
       WHERE id = ? AND userId = ?`,
      [...values, id, user.id]
    );

    if (!updated.success) {
      throw new Error(updated.error || 'Erro ao atualizar histórico');
    }

    const historyEntry = await findHistoryEntry(id, user.id);
    return NextResponse.json(formatHistoryEntry(historyEntry));
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Dados inválidos', details: error.errors }, { status: 400 });
    }

    console.error('Erro ao atualizar histórico de veículo (D1):', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    await ensureVehicleHistoryTable();

    const { id } = await params;

    const existingHistory = await queryD1One(
      `SELECT id FROM vehicle_history WHERE id = ? AND userId = ? LIMIT 1`,
      [id, user.id]
    );

    if (!existingHistory) {
      return NextResponse.json({ error: 'Registro não encontrado' }, { status: 404 });
    }

    const deleted = await executeD1(
      `DELETE FROM vehicle_history WHERE id = ? AND userId = ?`,
      [id, user.id]
    );

    if (!deleted.success) {
      throw new Error(deleted.error || 'Erro ao deletar histórico');
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Erro ao deletar histórico de veículo (D1):', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}
