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
        { error: 'Você não tem permissão para visualizar estas despesas' },
        { status: 403 }
      );
    }

    console.log(`⛽ [GET Vehicle Expenses] User: ${userId}, ViewAs: ${viewAsUserId}, Family: ${familyId}, Shared: ${isSharedAccess}`);

    // Buscar despesas de veículos do banco por família
    const expenses = await prisma.vehicleExpense.findMany({
      where: { familyId },
      orderBy: { date: 'desc' }
    });

    console.log(`✅ [VEHICLE-EXPENSES API] ${expenses.length} despesas encontradas para família ${familyId}`);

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
    const body = await request.json();
    const { viewAsUserId, ...data } = body;

    // Obter familyId efetivo considerando acesso compartilhado
    const { familyId, access, isSharedAccess } = await getEffectiveFamilyIdWithSharedAccess(
      userId, 
      viewAsUserId
    );

    // Verificar se pode editar
    if (!access.canEdit) {
      return NextResponse.json(
        { error: 'Você não tem permissão para criar despesas de veículos' },
        { status: 403 }
      );
    }

    console.log(`⛽ [POST Vehicle Expense] User: ${userId}, ViewAs: ${viewAsUserId}, Family: ${familyId}, Shared: ${isSharedAccess}`);

    // Criar despesa
    const expense = await prisma.vehicleExpense.create({
      data: {
        userId,
        familyId,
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
