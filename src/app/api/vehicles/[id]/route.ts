import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const data = await request.json();
    
    const vehicle = await prisma.vehicle.update({
      where: { 
        id: params.id,
        userId: session.user.id 
      },
      data: {
        ...data,
        licensePlate: data.plate || data.licensePlate,
        plate: data.plate
      }
    });

    return NextResponse.json(vehicle);
  } catch (error) {
    console.error('Erro ao atualizar veículo:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    // Deletar despesas relacionadas primeiro
    await prisma.vehicleExpense.deleteMany({
      where: { 
        vehicleId: params.id,
        userId: session.user.id 
      }
    });

    // Deletar manutenções agendadas
    await prisma.scheduledMaintenance.deleteMany({
      where: { 
        vehicleId: params.id,
        userId: session.user.id 
      }
    });

    // Deletar veículo
    await prisma.vehicle.delete({
      where: { 
        id: params.id,
        userId: session.user.id 
      }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Erro ao deletar veículo:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}