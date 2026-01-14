import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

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

    console.log('🚗 [VEHICLES API] Buscando veículos para:', session.user.email);

    // Buscar veículos do banco
    const vehicles = await prisma.vehicle.findMany({
      where: { userId },
      orderBy: { name: 'asc' }
    });

    console.log(`✅ [VEHICLES API] ${vehicles.length} veículos encontrados`);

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
