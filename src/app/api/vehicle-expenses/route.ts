import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const vehicleId = searchParams.get('vehicleId');

    const where = vehicleId 
      ? { userId: session.user.id, vehicleId }
      : { userId: session.user.id };

    const expenses = await prisma.vehicleExpense.findMany({
      where,
      orderBy: { date: 'desc' },
      include: {
        vehicle: {
          select: { name: true, brand: true, model: true }
        }
      }
    });

    return NextResponse.json(expenses);
  } catch (error) {
    console.error('Erro ao buscar despesas de veículos:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const data = await request.json();
    
    const expense = await prisma.vehicleExpense.create({
      data: {
        ...data,
        userId: session.user.id,
        date: new Date(data.date)
      }
    });

    return NextResponse.json(expense, { status: 201 });
  } catch (error) {
    console.error('Erro ao criar despesa de veículo:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}