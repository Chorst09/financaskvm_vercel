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

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    }

    const userId = (session.user as any).id;
    
    if (!userId) {
      return NextResponse.json({ error: 'Sessão inválida' }, { status: 401 });
    }

    const body = await request.json();
    const { name, brand, model, year, plate, color, purchaseOdometer, photoUrl, logoKey } = body;

    // Validações básicas
    if (!name || !brand || !model || !year) {
      return NextResponse.json({ 
        error: 'Campos obrigatórios: name, brand, model, year' 
      }, { status: 400 });
    }

    console.log('🚗 [VEHICLES API] Criando veículo:', { name, brand, model, year });

    // Criar veículo no banco
    const newVehicle = await prisma.vehicle.create({
      data: {
        userId,
        name,
        brand,
        model,
        year: parseInt(year),
        plate: plate || null,
        licensePlate: plate || null, // Manter compatibilidade
        color: color || null,
        purchaseOdometer: purchaseOdometer ? parseInt(purchaseOdometer) : null,
        photoUrl: photoUrl || null,
        logoKey: logoKey || null,
      }
    });

    console.log('✅ [VEHICLES API] Veículo criado:', newVehicle.id);

    // Retornar no formato esperado pelo frontend
    const formattedVehicle = {
      id: newVehicle.id,
      name: newVehicle.name,
      brand: newVehicle.brand,
      model: newVehicle.model,
      year: newVehicle.year,
      plate: newVehicle.plate || newVehicle.licensePlate,
      color: newVehicle.color || undefined,
      purchaseOdometer: newVehicle.purchaseOdometer || undefined,
      photoUrl: newVehicle.photoUrl || undefined,
      logoKey: newVehicle.logoKey || undefined
    };

    return NextResponse.json(formattedVehicle, { status: 201 });

  } catch (error) {
    console.error('❌ [VEHICLES API] Erro ao criar veículo:', error);
    return NextResponse.json({
      error: 'Erro ao criar veículo',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    }, { status: 500 });
  }
}
