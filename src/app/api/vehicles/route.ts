import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const vehicleSchema = z.object({
  name: z.string().min(1),
  brand: z.string().min(1),
  model: z.string().min(1),
  year: z.number().int().min(1900).max(new Date().getFullYear() + 1),
  licensePlate: z.string().min(1),
  plate: z.string().optional(),
  color: z.string().optional(),
  purchaseOdometer: z.number().int().min(0).optional(),
  photoUrl: z.string().optional(),
  logoKey: z.string().optional(),
});

// GET - Listar veículos
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const vehicles = await prisma.vehicle.findMany({
      where: { userId: session.user.id },
      orderBy: { name: 'asc' },
    });

    return NextResponse.json(vehicles);
  } catch (error) {
    console.error('Erro ao buscar veículos:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}

// POST - Criar veículo
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = vehicleSchema.parse(body);

    // Verificar se já existe um veículo com a mesma placa
    const existingVehicle = await prisma.vehicle.findFirst({
      where: {
        userId: session.user.id,
        licensePlate: validatedData.licensePlate,
      },
    });

    if (existingVehicle) {
      return NextResponse.json({ error: 'Já existe um veículo com esta placa' }, { status: 400 });
    }

    const vehicle = await prisma.vehicle.create({
      data: {
        ...validatedData,
        userId: session.user.id,
        plate: validatedData.plate || validatedData.licensePlate, // Compatibilidade
      },
    });

    return NextResponse.json(vehicle, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Dados inválidos', details: error.errors }, { status: 400 });
    }
    console.error('Erro ao criar veículo:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}