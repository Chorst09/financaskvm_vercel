import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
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

async function findHistoryEntry(id: string, userId: string) {
  return prisma.vehicleHistory.findFirst({ where: { id, userId } });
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

    const { id } = await params;
    const body = await request.json();
    const validatedData = vehicleHistoryUpdateSchema.parse(body);

    const existingHistory = await findHistoryEntry(id, user.id);
    if (!existingHistory) {
      return NextResponse.json({ error: 'Registro não encontrado' }, { status: 404 });
    }

    if (Object.keys(validatedData).length === 0) {
      return NextResponse.json(formatHistoryEntry(existingHistory));
    }

    const historyEntry = await prisma.vehicleHistory.update({
      where: { id },
      data: {
        ...(validatedData.eventType !== undefined ? { eventType: validatedData.eventType } : {}),
        ...(validatedData.title !== undefined ? { title: validatedData.title } : {}),
        ...(validatedData.description !== undefined ? { description: validatedData.description || null } : {}),
        ...(validatedData.date !== undefined ? { eventDate: new Date(validatedData.date) } : {}),
        ...(validatedData.odometer !== undefined ? { odometer: validatedData.odometer } : {}),
        ...(validatedData.amount !== undefined ? { amount: validatedData.amount } : {}),
        ...(validatedData.location !== undefined ? { location: validatedData.location || null } : {}),
        ...(validatedData.fileDataUri !== undefined ? { fileDataUri: validatedData.fileDataUri || null } : {}),
        ...(validatedData.fileName !== undefined ? { fileName: validatedData.fileName || null } : {}),
        ...(validatedData.fileType !== undefined ? { fileType: validatedData.fileType || null } : {}),
      },
    });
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

    const { id } = await params;

    const existingHistory = await findHistoryEntry(id, user.id);

    if (!existingHistory) {
      return NextResponse.json({ error: 'Registro não encontrado' }, { status: 404 });
    }

    await prisma.vehicleHistory.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Erro ao deletar histórico de veículo (D1):', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}
