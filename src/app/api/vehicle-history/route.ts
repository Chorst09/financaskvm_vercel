import { NextRequest, NextResponse } from 'next/server';
import { executeD1, queryD1All, queryD1One } from '@/lib/d1-client';
import { getSessionUser } from '@/lib/api-session';
import { z } from 'zod';

const vehicleHistoryCreateSchema = z.object({
  vehicleId: z.string().min(1, 'Veículo é obrigatório'),
  eventType: z.enum(['purchase', 'first_review', 'review', 'maintenance', 'other']),
  title: z.string().min(1, 'Título é obrigatório'),
  description: z.string().optional(),
  date: z.string(),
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

export async function GET(request: NextRequest) {
  try {
    const user = await getSessionUser();

    if (!user?.id) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    }

    await ensureVehicleHistoryTable();

    const { searchParams } = new URL(request.url);
    const vehicleId = searchParams.get('vehicleId');

    const filters: string[] = [];
    const params: any[] = [user.id];

    if (vehicleId) {
      filters.push('AND vehicleId = ?');
      params.push(vehicleId);
    }

    const history = await queryD1All(
      `SELECT id, userId, vehicleId, eventType, title, description, eventDate, odometer, amount, location, fileDataUri, fileName, fileType, createdAt, updatedAt
       FROM vehicle_history
       WHERE userId = ?
       ${filters.join(' ')}
       ORDER BY datetime(eventDate) DESC, datetime(createdAt) DESC`,
      params
    );

    return NextResponse.json(history.map(formatHistoryEntry));
  } catch (error) {
    console.error('Erro ao buscar histórico de veículos (D1):', error);
    return NextResponse.json(
      {
        error: 'Erro ao buscar histórico de veículos',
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

    await ensureVehicleHistoryTable();

    const body = await request.json();
    const validatedData = vehicleHistoryCreateSchema.parse(body);

    const vehicle = await queryD1One(
      `SELECT id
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
      `INSERT INTO vehicle_history (
        id, userId, vehicleId, eventType, title, description, eventDate,
        odometer, amount, location, fileDataUri, fileName, fileType, createdAt, updatedAt
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        user.id,
        validatedData.vehicleId,
        validatedData.eventType,
        validatedData.title,
        validatedData.description ?? null,
        new Date(validatedData.date).toISOString(),
        validatedData.odometer ?? null,
        validatedData.amount ?? null,
        validatedData.location ?? null,
        validatedData.fileDataUri ?? null,
        validatedData.fileName ?? null,
        validatedData.fileType ?? null,
        now,
        now,
      ]
    );

    if (!inserted.success) {
      throw new Error(inserted.error || 'Erro ao criar histórico');
    }

    return NextResponse.json(
      formatHistoryEntry({
        id,
        vehicleId: validatedData.vehicleId,
        eventType: validatedData.eventType,
        title: validatedData.title,
        description: validatedData.description ?? null,
        eventDate: new Date(validatedData.date).toISOString(),
        odometer: validatedData.odometer ?? null,
        amount: validatedData.amount ?? null,
        location: validatedData.location ?? null,
        fileDataUri: validatedData.fileDataUri ?? null,
        fileName: validatedData.fileName ?? null,
        fileType: validatedData.fileType ?? null,
        createdAt: now,
        updatedAt: now,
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

    console.error('Erro ao criar histórico de veículo (D1):', error);
    return NextResponse.json(
      {
        error: 'Erro ao criar histórico de veículo',
        details: error instanceof Error ? error.message : 'Erro desconhecido',
      },
      { status: 500 }
    );
  }
}
