import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

function normalizePlan(plan: any) {
  return {
    ...plan,
    features: Array.isArray(plan.features) ? plan.features : [],
    isActive: Boolean(plan.isActive),
    price: Number(plan.price || 0),
    durationDays: Number(plan.durationDays || 0),
  };
}

export async function GET() {
  try {
    const plans = await prisma.licensePlan.findMany({
      where: { isActive: true },
      orderBy: { durationDays: 'asc' },
    });

    const response = NextResponse.json(plans.map(normalizePlan));
    response.headers.set('Cache-Control', 'no-cache, no-store, must-revalidate');
    return response;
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
        durationDays: Number(data.durationDays),
        price: Number(data.price),
        features: data.features || [],
        isActive: data.isActive !== false,
      },
    });

    return NextResponse.json(normalizePlan(plan));
  } catch (error) {
    console.error('Erro ao criar plano:', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}
