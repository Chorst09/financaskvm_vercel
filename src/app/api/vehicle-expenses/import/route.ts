import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Não autenticado' },
        { status: 401 }
      );
    }

    const { expenses } = await request.json();

    if (!Array.isArray(expenses) || expenses.length === 0) {
      return NextResponse.json(
        { error: 'Nenhuma despesa fornecida' },
        { status: 400 }
      );
    }

    // Buscar o veículo do usuário
    const vehicle = await prisma.vehicle.findFirst({
      where: {
        userId: session.user.id
      }
    });

    if (!vehicle) {
      return NextResponse.json(
        { error: 'Nenhum veículo encontrado para este usuário' },
        { status: 404 }
      );
    }

    let importedCount = 0;
    const errors: string[] = [];

    for (const expense of expenses) {
      try {
        // Verificar se a despesa já existe
        const existing = await prisma.vehicleExpense.findFirst({
          where: {
            userId: session.user.id,
            vehicleId: vehicle.id,
            description: expense.description,
            amount: expense.amount,
            date: new Date(expense.date)
          }
        });

        if (existing) {
          console.log(`Despesa já existe: ${expense.description}`);
          continue;
        }

        // Criar a despesa
        await prisma.vehicleExpense.create({
          data: {
            userId: session.user.id,
            vehicleId: vehicle.id,
            description: expense.description || 'Despesa',
            amount: parseFloat(expense.amount) || 0,
            type: expense.type || 'other',
            date: new Date(expense.date || new Date()),
            odometer: expense.odometer ? parseInt(expense.odometer) : null,
            fuelType: expense.fuelType || null,
            quantity: expense.quantity ? parseFloat(expense.quantity) : null,
            pricePerLiter: expense.pricePerLiter ? parseFloat(expense.pricePerLiter) : null,
          }
        });

        importedCount++;
      } catch (error) {
        console.error('Erro ao importar despesa:', error);
        errors.push(`${expense.description}: ${error instanceof Error ? error.message : 'Erro desconhecido'}`);
      }
    }

    return NextResponse.json({
      success: true,
      count: importedCount,
      total: expenses.length,
      errors: errors.length > 0 ? errors : undefined
    });

  } catch (error) {
    console.error('Erro ao importar despesas de veículos:', error);
    return NextResponse.json(
      { error: 'Erro ao importar despesas' },
      { status: 500 }
    );
  }
}
