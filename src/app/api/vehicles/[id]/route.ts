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
  plate: z.string().optional(),
  licensePlate: z.string().optional(),
  color: z.string().optional(),
  purchaseOdometer: z.number().int().min(0).optional(),
  photoUrl: z.string().max(2000000).optional(), // Aumentado para 2MB em base64
  logoKey: z.string().optional(),
});

// PUT - Atualizar veículo
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    console.log('🚗 [VEHICLES UPDATE] Iniciando atualização...');
    
    const session = await getServerSession(authOptions);
    console.log('🔐 [VEHICLES UPDATE] Sessão:', session ? 'Encontrada' : 'Não encontrada');
    console.log('👤 [VEHICLES UPDATE] User ID:', session?.user?.id);
    
    if (!session?.user?.id) {
      console.log('❌ [VEHICLES UPDATE] Não autorizado - sem sessão');
      return NextResponse.json({ 
        error: 'Não autorizado',
        message: 'Você precisa estar logado para atualizar veículos'
      }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    
    console.log('🚗 [VEHICLES UPDATE] Vehicle ID:', id);
    console.log('🚗 [VEHICLES UPDATE] Body recebido:', JSON.stringify(body, null, 2));
    
    const validatedData = vehicleSchema.parse(body);
    
    console.log('✅ [VEHICLES UPDATE] Dados validados:', JSON.stringify(validatedData, null, 2));

    // Verificar se o veículo pertence ao usuário
    const existingVehicle = await prisma.vehicle.findFirst({
      where: { id, userId: session.user.id },
    });

    if (!existingVehicle) {
      return NextResponse.json({ error: 'Veículo não encontrado' }, { status: 404 });
    }

    // Verificar se já existe outro veículo com a mesma placa (se fornecida)
    const plateToCheck = validatedData.plate || validatedData.licensePlate;
    if (plateToCheck) {
      const duplicateVehicle = await prisma.vehicle.findFirst({
        where: {
          userId: session.user.id,
          OR: [
            { licensePlate: plateToCheck },
            { plate: plateToCheck }
          ],
          id: { not: id },
        },
      });

      if (duplicateVehicle) {
        return NextResponse.json({ error: 'Já existe outro veículo com esta placa' }, { status: 400 });
      }
    }

    const updatedVehicle = await prisma.vehicle.update({
      where: { id },
      data: {
        name: validatedData.name,
        brand: validatedData.brand,
        model: validatedData.model,
        year: validatedData.year,
        plate: validatedData.plate || validatedData.licensePlate,
        licensePlate: validatedData.plate || validatedData.licensePlate,
        color: validatedData.color,
        purchaseOdometer: validatedData.purchaseOdometer,
        photoUrl: validatedData.photoUrl,
        logoKey: validatedData.logoKey,
      },
    });

    console.log('✅ [VEHICLES UPDATE] Veículo atualizado:', updatedVehicle.id);
    console.log('📸 [VEHICLES UPDATE] PhotoUrl salvo:', updatedVehicle.photoUrl ? 'Sim' : 'Não');
    console.log('🎨 [VEHICLES UPDATE] LogoKey salvo:', updatedVehicle.logoKey || 'Nenhum');

    return NextResponse.json(updatedVehicle);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Dados inválidos', details: error.errors }, { status: 400 });
    }
    console.error('Erro ao atualizar veículo:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}

// PATCH - Atualizar apenas alguns campos (ex: foto)
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    console.log('🚗 [VEHICLES PATCH] Iniciando atualização parcial...');
    
    const session = await getServerSession(authOptions);
    console.log('🔐 [VEHICLES PATCH] Sessão:', session ? 'Encontrada' : 'Não encontrada');
    console.log('👤 [VEHICLES PATCH] User ID:', session?.user?.id);
    
    if (!session?.user?.id) {
      console.log('❌ [VEHICLES PATCH] Não autorizado - sem sessão');
      return NextResponse.json({ 
        error: 'Não autorizado',
        message: 'Você precisa estar logado para atualizar veículos'
      }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    
    console.log('🚗 [VEHICLES PATCH] Vehicle ID:', id);
    console.log('📸 [VEHICLES PATCH] Atualizando campos:', Object.keys(body));
    
    // Verificar se o veículo pertence ao usuário
    const existingVehicle = await prisma.vehicle.findFirst({
      where: { id, userId: session.user.id },
    });

    if (!existingVehicle) {
      console.log('❌ [VEHICLES PATCH] Veículo não encontrado');
      return NextResponse.json({ error: 'Veículo não encontrado' }, { status: 404 });
    }

    // Atualizar apenas os campos fornecidos
    const updatedVehicle = await prisma.vehicle.update({
      where: { id },
      data: body,
    });

    console.log('✅ [VEHICLES PATCH] Veículo atualizado:', updatedVehicle.id);
    if (body.photoUrl !== undefined) {
      console.log('📸 [VEHICLES PATCH] PhotoUrl atualizado:', updatedVehicle.photoUrl ? 'Sim' : 'Removido');
    }

    return NextResponse.json(updatedVehicle);
  } catch (error) {
    console.error('❌ [VEHICLES PATCH] Erro:', error);
    return NextResponse.json({ 
      error: 'Erro ao atualizar veículo',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    }, { status: 500 });
  }
}

// DELETE - Excluir veículo
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { id } = await params;

    // Verificar se o veículo pertence ao usuário
    const existingVehicle = await prisma.vehicle.findFirst({
      where: { id, userId: session.user.id },
    });

    if (!existingVehicle) {
      return NextResponse.json({ error: 'Veículo não encontrado' }, { status: 404 });
    }

    // Excluir o veículo (as despesas e manutenções serão excluídas em cascata)
    await prisma.vehicle.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Erro ao excluir veículo:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}