import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const vehicleExpenseCreateSchema = z.object({
  vehicleId: z.string().min(1, 'Veículo é obrigatório'),
  description: z.string().min(1, 'Descrição é obrigatória'),
  amount: z.number().positive('Valor deve ser positivo'),
  expenseType: z.enum(['fuel', 'maintenance', 'documents', 'insurance', 'other']),
  date: z.string(),
  odometer: z.number().int().min(0).optional(),
  fuelType: z.enum(['gasoline', 'ethanol', 'diesel', 'alcohol', 'common_gasoline', 'additive_gasoline', 'premium_gasoline']).optional(),
  quantity: z.number().positive().optional(),
  pricePerLiter: z.number().positive().optional(),
  liters: z.number().positive().optional(), // Alias para quantity
  station: z.string().optional(),
  maintenanceType: z.string().optional(),
});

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

    console.log('⛽ [VEHICLE-EXPENSES API] Buscando despesas para:', session.user.email);

    // Buscar despesas de veículos do banco
    const expenses = await prisma.vehicleExpense.findMany({
      where: { userId },
      orderBy: { date: 'desc' }
    });

    console.log(`✅ [VEHICLE-EXPENSES API] ${expenses.length} despesas encontradas`);

    // Transformar para o formato esperado pelo frontend
    const formattedExpenses = expenses.map(e => ({
      id: e.id,
      vehicleId: e.vehicleId,
      description: e.description,
      amount: e.amount,
      expenseType: e.type, // 'fuel', 'maintenance', 'documents', 'insurance', 'other'
      date: e.date.toISOString(),
      odometer: e.odometer || undefined,
      fuelType: e.fuelType || undefined,
      liters: e.quantity || undefined,
      pricePerLiter: e.pricePerLiter || undefined,
      station: e.station || undefined,
      maintenanceType: e.maintenanceType || undefined,
      // Campos adicionais para compatibilidade
      type: e.type,
      quantity: e.quantity,
    }));

    return NextResponse.json(formattedExpenses);

  } catch (error) {
    console.error('❌ [VEHICLE-EXPENSES API] Erro:', error);
    return NextResponse.json({
      error: 'Erro ao buscar despesas de veículos',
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
    console.log('⛽ [VEHICLE-EXPENSES API] Criando despesa:', body);

    // Validar dados
    const validatedData = vehicleExpenseCreateSchema.parse(body);

    // Calcular pricePerLiter se não fornecido (para combustível)
    let pricePerLiter = validatedData.pricePerLiter;
    const quantity = validatedData.quantity || validatedData.liters;
    
    if (validatedData.expenseType === 'fuel' && !pricePerLiter && quantity && quantity > 0) {
      pricePerLiter = validatedData.amount / quantity;
    }

    // Verificar se o veículo pertence ao usuário
    const vehicle = await prisma.vehicle.findFirst({
      where: {
        id: validatedData.vehicleId,
        userId: userId,
      },
    });

    if (!vehicle) {
      return NextResponse.json({ error: 'Veículo não encontrado' }, { status: 404 });
    }

    // Criar despesa no banco
    const newExpense = await prisma.vehicleExpense.create({
      data: {
        userId: userId,
        vehicleId: validatedData.vehicleId,
        description: validatedData.description,
        amount: validatedData.amount,
        type: validatedData.expenseType, // Mapear expenseType para type
        date: new Date(validatedData.date),
        odometer: validatedData.odometer || null,
        fuelType: validatedData.fuelType || null,
        quantity: quantity || null, // Usar liters se quantity não estiver presente
        pricePerLiter: pricePerLiter || null,
        station: validatedData.station || null,
        maintenanceType: validatedData.maintenanceType || null,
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

    console.log('✅ [VEHICLE-EXPENSES API] Despesa criada:', newExpense.id);

    // Retornar no formato esperado pelo frontend
    const formattedExpense = {
      id: newExpense.id,
      vehicleId: newExpense.vehicleId,
      description: newExpense.description,
      amount: newExpense.amount,
      expenseType: newExpense.type,
      date: newExpense.date.toISOString(),
      odometer: newExpense.odometer || undefined,
      fuelType: newExpense.fuelType || undefined,
      liters: newExpense.quantity || undefined,
      pricePerLiter: newExpense.pricePerLiter || undefined,
      station: newExpense.station || undefined,
      maintenanceType: newExpense.maintenanceType || undefined,
      type: newExpense.type,
      quantity: newExpense.quantity,
      vehicle: newExpense.vehicle,
    };

    return NextResponse.json(formattedExpense, { status: 201 });

  } catch (error) {
    if (error instanceof z.ZodError) {
      console.error('❌ [VEHICLE-EXPENSES API] Erro de validação:', error.errors);
      return NextResponse.json({
        error: 'Dados inválidos',
        details: error.errors
      }, { status: 400 });
    }
    
    console.error('❌ [VEHICLE-EXPENSES API] Erro ao criar despesa:', error);
    return NextResponse.json({
      error: 'Erro ao criar despesa de veículo',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    }, { status: 500 });
  }
}
