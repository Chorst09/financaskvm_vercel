import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const vehicleExpenseUpdateSchema = z.object({
  vehicleId: z.string().min(1).optional(),
  description: z.string().min(1).optional(),
  amount: z.number().positive().optional(),
  type: z.enum(['fuel', 'maintenance', 'documents', 'insurance', 'other']).optional(),
  date: z.string().optional(),
  odometer: z.number().int().min(0).optional(),
  fuelType: z.enum(['gasoline', 'ethanol', 'diesel', 'alcohol', 'common_gasoline', 'additive_gasoline', 'premium_gasoline']).optional(),
  quantity: z.number().positive().optional(),
  pricePerLiter: z.number().positive().optional(),
});

// GET - Buscar despesa específica
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const vehicleExpense = await prisma.vehicleExpense.findFirst({
      where: {
        id: params.id,
        userId: session.user.id,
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

    if (!vehicleExpense) {
      return NextResponse.json({ error: 'Despesa não encontrada' }, { status: 404 });
    }

    return NextResponse.json(vehicleExpense);
  } catch (error) {
    console.error('Erro ao buscar despesa:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}

// PUT - Atualizar despesa
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = vehicleExpenseUpdateSchema.parse(body);

    // Verificar se a despesa existe e pertence ao usuário
    const existingExpense = await prisma.vehicleExpense.findFirst({
      where: {
        id: params.id,
        userId: session.user.id,
      },
    });

    if (!existingExpense) {
      return NextResponse.json({ error: 'Despesa não encontrada' }, { status: 404 });
    }

    // Se vehicleId foi fornecido, verificar se o veículo pertence ao usuário
    if (validatedData.vehicleId) {
      const vehicle = await prisma.vehicle.findFirst({
        where: {
          id: validatedData.vehicleId,
          userId: session.user.id,
        },
      });

      if (!vehicle) {
        return NextResponse.json({ error: 'Veículo não encontrado' }, { status: 404 });
      }
    }

    const updateData: any = { ...validatedData };
    if (validatedData.date) {
      updateData.date = new Date(validatedData.date);
    }

    const vehicleExpense = await prisma.vehicleExpense.update({
      where: { id: params.id },
      data: updateData,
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

    return NextResponse.json(vehicleExpense);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Dados inválidos', details: error.errors }, { status: 400 });
    }
    console.error('Erro ao atualizar despesa:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}

// DELETE - Deletar despesa
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    // Verificar se a despesa existe e pertence ao usuário
    const existingExpense = await prisma.vehicleExpense.findFirst({
      where: {
        id: params.id,
        userId: session.user.id,
      },
    });

    if (!existingExpense) {
      return NextResponse.json({ error: 'Despesa não encontrada' }, { status: 404 });
    }

    await prisma.vehicleExpense.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Erro ao deletar despesa:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}