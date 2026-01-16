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
      pricePerLiter: e.pricePerLiter || undefined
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
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    }

    const userId = (session.user as any).id;
    const data = await request.json();

    // Criar despesa
    const expense = await prisma.vehicleExpense.create({
      data: {
        userId,
        vehicleId: data.vehicleId,
        description: data.description,
        amount: parseFloat(data.amount),
        type: data.expenseType || 'other',
        date: new Date(data.date),
        odometer: data.odometer ? parseInt(data.odometer) : null,
        fuelType: data.fuelType || null,
        quantity: data.liters ? parseFloat(data.liters) : null,
        pricePerLiter: data.pricePerLiter ? parseFloat(data.pricePerLiter) : null,
      }
    });

    // Retornar no formato esperado
    return NextResponse.json({
      id: expense.id,
      vehicleId: expense.vehicleId,
      description: expense.description,
      amount: expense.amount,
      expenseType: expense.type,
      date: expense.date.toISOString(),
      odometer: expense.odometer || undefined,
      fuelType: expense.fuelType || undefined,
      liters: expense.quantity || undefined,
      pricePerLiter: expense.pricePerLiter || undefined
    });

  } catch (error) {
    console.error('❌ [VEHICLE-EXPENSES API] Erro ao criar:', error);
    return NextResponse.json({
      error: 'Erro ao criar despesa',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    }, { status: 500 });
  }
}
