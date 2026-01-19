import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { getEffectiveFamilyIdWithSharedAccess } from '@/lib/shared-access-helper';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    }

    const userId = (session.user as any).id;
    
    if (!userId) {
      return NextResponse.json({ error: 'Sessão inválida' }, { status: 401 });
    }

    // Obter parâmetro viewAsUserId da query string
    const { searchParams } = new URL(request.url);
    const viewAsUserId = searchParams.get('viewAsUserId');

    // Obter familyId efetivo considerando acesso compartilhado
    const { familyId, access, isSharedAccess } = await getEffectiveFamilyIdWithSharedAccess(
      userId, 
      viewAsUserId
    );

    if (!access.allowed) {
      return NextResponse.json(
        { error: 'Você não tem permissão para visualizar estes veículos' },
        { status: 403 }
      );
    }

    console.log(`🚗 [GET Vehicles] User: ${userId}, ViewAs: ${viewAsUserId}, Family: ${familyId}, Shared: ${isSharedAccess}`);

    // Buscar veículos do banco por família
    const vehicles = await prisma.vehicle.findMany({
      where: { familyId },
      orderBy: { name: 'asc' }
    });

    console.log(`✅ [VEHICLES API] ${vehicles.length} veículos encontrados para família ${familyId}`);

    // Transformar para o formato esperado pelo frontend
    const formattedVehicles = vehicles.map(v => ({
      id: v.id,
      name: v.name,
      brand: v.brand,
      model: v.model,
      year: v.year,
      plate: v.plate || v.licensePlate,
      color: v.color || undefined,
      purchaseOdometer: v.purchaseOdometer || undefined,
      photoUrl: v.photoUrl || undefined,
      logoKey: v.logoKey || undefined
    }));

    return NextResponse.json(formattedVehicles);

  } catch (error) {
    console.error('❌ [VEHICLES API] Erro:', error);
    return NextResponse.json({
      error: 'Erro ao buscar veículos',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    }, { status: 500 });
  }
}
