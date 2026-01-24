import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// PATCH - Atualizar foto do veículo (sem verificação de sessão)
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    
    console.log('📸 [VEHICLE PHOTO] Atualizando foto do veículo:', id);
    console.log('📸 [VEHICLE PHOTO] PhotoUrl fornecido:', body.photoUrl ? 'Sim' : 'Não');
    
    // Verificar se o veículo existe
    const existingVehicle = await prisma.vehicle.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        userId: true,
      }
    });

    if (!existingVehicle) {
      console.log('❌ [VEHICLE PHOTO] Veículo não encontrado');
      return NextResponse.json({ 
        error: 'Veículo não encontrado' 
      }, { status: 404 });
    }

    console.log('✅ [VEHICLE PHOTO] Veículo encontrado:', existingVehicle.name);

    // Atualizar foto
    const updatedVehicle = await prisma.vehicle.update({
      where: { id },
      data: { 
        photoUrl: body.photoUrl 
      },
    });

    console.log('✅ [VEHICLE PHOTO] Foto atualizada com sucesso');
    console.log('📸 [VEHICLE PHOTO] Nova foto:', updatedVehicle.photoUrl ? 'Definida' : 'Removida');

    return NextResponse.json({
      success: true,
      vehicle: {
        id: updatedVehicle.id,
        name: updatedVehicle.name,
        photoUrl: updatedVehicle.photoUrl,
      }
    });
  } catch (error) {
    console.error('❌ [VEHICLE PHOTO] Erro:', error);
    return NextResponse.json({ 
      error: 'Erro ao atualizar foto',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    }, { status: 500 });
  }
}
