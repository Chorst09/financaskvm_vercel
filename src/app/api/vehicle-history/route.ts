import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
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

function formatHistoryEntry(row: any) {
  return {
    id: row.id,
    vehicleId: row.vehicleId,
    eventType: row.eventType,
    title: row.title,
    description: row.description || undefined,
    date: row.eventDate instanceof Date ? row.eventDate.toISOString() : row.eventDate,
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

    const { searchParams } = new URL(request.url);
    const vehicleId = searchParams.get('vehicleId');

    const history = await prisma.vehicleHistory.findMany({
      where: {
        userId: user.id,
        ...(vehicleId ? { vehicleId } : {}),
      },
      orderBy: [
        { eventDate: 'desc' },
        { createdAt: 'desc' },
      ],
    });

    return NextResponse.json(history.map(formatHistoryEntry));
  } catch (error) {
    console.error('Erro ao buscar histórico de veículos:', error);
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

    const body = await request.json();
    const validatedData = vehicleHistoryCreateSchema.parse(body);

    const vehicle = await prisma.vehicle.findFirst({
      where: { id: validatedData.vehicleId, userId: user.id },
      select: { id: true },
    });

    if (!vehicle) {
      return NextResponse.json({ error: 'Veículo não encontrado' }, { status: 404 });
    }

    const created = await prisma.vehicleHistory.create({
      data: {
        userId: user.id,
        vehicleId: validatedData.vehicleId,
        eventType: validatedData.eventType,
        title: validatedData.title,
        description: validatedData.description ?? null,
        eventDate: new Date(validatedData.date),
        odometer: validatedData.odometer ?? null,
        amount: validatedData.amount ?? null,
        location: validatedData.location ?? null,
        fileDataUri: validatedData.fileDataUri ?? null,
        fileName: validatedData.fileName ?? null,
        fileType: validatedData.fileType ?? null,
      },
    });

    return NextResponse.json(
      formatHistoryEntry(created),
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

    console.error('Erro ao criar histórico de veículo:', error);
    return NextResponse.json(
      {
        error: 'Erro ao criar histórico de veículo',
        details: error instanceof Error ? error.message : 'Erro desconhecido',
      },
      { status: 500 }
    );
  }
}
