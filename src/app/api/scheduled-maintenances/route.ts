import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const scheduledMaintenanceSchema = z.object({
  vehicleId: z.string().min(1),
  title: z.string().min(1),
  description: z.string().optional(),
  date: z.string(),
  type: z.enum(['maintenance', 'inspection', 'insurance']),
  isCompleted: z.boolean().optional().default(false),
});

// GET - Listar manutenções agendadas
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

    const where: any = { userId: session.user.id };

    if (vehicleId) {
      where.vehicleId = vehicleId;
    }

    if (startDate && endDate) {
      where.date = {
        gte: new Date(startDate),
        lte: new Date(endDate),
      };
    }

    if (isCompleted !== null) {
      where.isCompleted = isCompleted === 'true';
    }

    const scheduledMaintenances = await prisma.scheduledMaintenance.findMany({
      where,
      include: {
        vehicle: {
          select: {
            id: true,
            name: true,
            brand: true,
            model: true,
            licensePlate: true,
          },
        },
      },
      orderBy: { date: 'asc' },
    });

    return NextResponse.json(scheduledMaintenances);
  } catch (error) {
    console.error('Erro ao buscar manutenções agendadas:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}

// POST - Criar manutenção agendada
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = scheduledMaintenanceSchema.parse(body);

    // Verificar se o veículo pertence ao usuário
    const vehicle = await prisma.vehicle.findFirst({
      where: {
        id: validatedData.vehicleId,
        userId: session.user.id,
      },
    });

    if (!vehicle) {
      return NextResponse.json({ error: 'Veículo não encontrado' }, { status: 404 });
    }

    const scheduledMaintenance = await prisma.scheduledMaintenance.create({
      data: {
        ...validatedData,
        userId: session.user.id,
        date: new Date(validatedData.date),
      },
      include: {
        vehicle: {
          select: {
            id: true,
            name: true,
            brand: true,
            model: true,
            licensePlate: true,
          },
        },
      },
    });

    return NextResponse.json(scheduledMaintenance, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Dados inválidos', details: error.errors }, { status: 400 });
    }
    console.error('Erro ao criar manutenção agendada:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}