import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    console.log('🔍 API: Buscando planos ativos...');
    
    const plans = await prisma.licensePlan.findMany({
      where: { isActive: true },
      orderBy: { durationDays: 'asc' },
    });

    console.log(`📋 API: ${plans.length} planos encontrados`);
    plans.forEach(plan => {
      console.log(`   - ${plan.displayName}: R$ ${plan.price.toFixed(2)} (${plan.durationDays} dias)`);
    });

    // Adicionar headers para evitar cache
    const response = NextResponse.json(plans);
    response.headers.set('Cache-Control', 'no-cache, no-store, must-revalidate');
    response.headers.set('Pragma', 'no-cache');
    response.headers.set('Expires', '0');
    
    return response;
  } catch (error) {
    console.error('❌ Erro ao buscar planos:', error);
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
