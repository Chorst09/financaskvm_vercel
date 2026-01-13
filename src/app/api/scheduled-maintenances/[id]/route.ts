import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const scheduledMaintenanceUpdateSchema = z.object({
  vehicleId: z.string().min(1).optional(),
  title: z.string().min(1).optional(),
  description: z.string().optional(),
  date: z.string().optional(),
  type: z.enum(['maintenance', 'inspection', 'insurance']).optional(),
  isCompleted: z.boolean().optional(),
});

// GET - Buscar manutenção específica
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const scheduledMaintenance = await prisma.scheduledMaintenance.findFirst({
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

    if (!scheduledMaintenance) {
      return NextResponse.json({ error: 'Manutenção não encontrada' }, { status: 404 });
    }

    return NextResponse.json(scheduledMaintenance);
  } catch (error) {
    console.error('Erro ao buscar manutenção:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}

// PUT - Atualizar manutenção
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
    const validatedData = scheduledMaintenanceUpdateSchema.parse(body);

    // Verificar se a manutenção existe e pertence ao usuário
    const existingMaintenance = await prisma.scheduledMaintenance.findFirst({
      where: {
        id: params.id,
        userId: session.user.id,
      },
    });

    if (!existingMaintenance) {
      return NextResponse.json({ error: 'Manutenção não encontrada' }, { status: 404 });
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

    const scheduledMaintenance = await prisma.scheduledMaintenance.update({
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

    return NextResponse.json(scheduledMaintenance);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Dados inválidos', details: error.errors }, { status: 400 });
    }
    console.error('Erro ao atualizar manutenção:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}

// DELETE - Deletar manutenção
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    // Verificar se a manutenção existe e pertence ao usuário
    const existingMaintenance = await prisma.scheduledMaintenance.findFirst({
      where: {
        id: params.id,
        userId: session.user.id,
      },
    });

    if (!existingMaintenance) {
      return NextResponse.json({ error: 'Manutenção não encontrada' }, { status: 404 });
    }

    await prisma.scheduledMaintenance.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Erro ao deletar manutenção:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}