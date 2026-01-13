import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const vehicleExpenseSchema = z.object({
  vehicleId: z.string().min(1),
  description: z.string().min(1),
  amount: z.number().positive(),
  type: z.enum(['fuel', 'maintenance', 'documents', 'insurance', 'other']),
  date: z.string(),
  odometer: z.number().int().min(0).optional(),
  fuelType: z.enum(['gasoline', 'ethanol', 'diesel']).optional(),
  quantity: z.number().positive().optional(),
  pricePerLiter: z.number().positive().optional(),
});

// GET - Listar despesas de veículos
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

    const vehicleExpenses = await prisma.vehicleExpense.findMany({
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
      orderBy: { date: 'desc' },
    });

    return NextResponse.json(vehicleExpenses);
  } catch (error) {
    console.error('Erro ao buscar despesas de veículos:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}

// POST - Criar despesa de veículo
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = vehicleExpenseSchema.parse(body);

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

    const vehicleExpense = await prisma.vehicleExpense.create({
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

    return NextResponse.json(vehicleExpense, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Dados inválidos', details: error.errors }, { status: 400 });
    }
    console.error('Erro ao criar despesa de veículo:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}