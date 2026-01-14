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

    const forecasts = await prisma.forecastItem.findMany({
      where: { userId: session.user.id },
      orderBy: { date: 'desc' }
    });

    return NextResponse.json(forecasts);
  } catch (error) {
    console.error('Erro ao buscar previsões:', error);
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
    
    const forecast = await prisma.forecastItem.create({
      data: {
        ...data,
        userId: session.user.id,
        date: new Date(data.date),
        dueDate: data.dueDate ? new Date(data.dueDate) : null
      }
    });

    return NextResponse.json(forecast, { status: 201 });
  } catch (error) {
    console.error('Erro ao criar previsão:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}