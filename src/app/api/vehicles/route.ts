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
    console.log('🚗 [VEHICLES API] POST request recebido');
    
    const session = await getServerSession(authOptions);
    console.log('🔐 [VEHICLES API] Sessão:', session ? 'Encontrada' : 'Não encontrada');
    
    if (!session || !session.user) {
      console.log('❌ [VEHICLES API] Não autenticado');
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    }

    const userId = (session.user as any).id;
    console.log('👤 [VEHICLES API] User ID:', userId);
    
    if (!userId) {
      console.log('❌ [VEHICLES API] Sessão inválida - sem userId');
      return NextResponse.json({ error: 'Sessão inválida' }, { status: 401 });
    }

    const body = await request.json();
    console.log('📝 [VEHICLES API] Body recebido:', JSON.stringify(body, null, 2));
    
    const { name, brand, model, year, plate, licensePlate, color, purchaseOdometer, photoUrl, logoKey } = body;

    // Validações básicas
    if (!name || !brand || !model || !year) {
      console.log('❌ [VEHICLES API] Campos obrigatórios faltando:', { name, brand, model, year });
      return NextResponse.json({ 
        error: 'Campos obrigatórios: name, brand, model, year' 
      }, { status: 400 });
    }

    console.log('🚗 [VEHICLES API] Criando veículo:', { name, brand, model, year, userId });

    // Usar plate ou licensePlate, o que estiver disponível
    const finalPlate = plate || licensePlate || `TEMP-${Date.now()}`;

    // Criar veículo no banco
    const vehicleData = {
      userId,
      familyId: null, // familyId é opcional agora
      name,
      brand,
      model,
      year: typeof year === 'string' ? parseInt(year) : year,
      licensePlate: finalPlate, // licensePlate é obrigatório no schema
      plate: plate || licensePlate || null,
      color: color || null,
      purchaseOdometer: purchaseOdometer ? (typeof purchaseOdometer === 'string' ? parseInt(purchaseOdometer) : purchaseOdometer) : null,
      photoUrl: photoUrl || null,
      logoKey: logoKey || null,
    };
    
    console.log('💾 [VEHICLES API] Dados para inserção:', JSON.stringify(vehicleData, null, 2));

    const newVehicle = await prisma.vehicle.create({
      data: vehicleData
    });

    console.log('✅ [VEHICLES API] Veículo criado com sucesso:', newVehicle.id);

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
    console.error('❌ [VEHICLES API] Stack trace:', error instanceof Error ? error.stack : 'N/A');
    return NextResponse.json({
      error: 'Erro ao criar veículo',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    }, { status: 500 });
  }
}
