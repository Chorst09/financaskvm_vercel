import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const plans = await prisma.licensePlan.findMany({
      where: { isActive: true },
      orderBy: { durationDays: 'asc' },
    });

    return NextResponse.json(plans);
  } catch (error) {
    console.error('Erro ao buscar planos:', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const data = await request.json();
    
    const plan = await prisma.licensePlan.create({
      data: {
        name: data.name,
        displayName: data.displayName,
        durationDays: data.durationDays,
        price: data.price,
        features: data.features || [],
        isActive: data.isActive ?? true,
      },
    });

    return NextResponse.json(plan);
  } catch (error) {
    console.error('Erro ao criar plano:', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}
