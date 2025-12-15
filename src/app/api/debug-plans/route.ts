import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    console.log('🔍 Debug: Verificando planos no banco...');
    
    const plans = await prisma.licensePlan.findMany({
      orderBy: { durationDays: 'asc' },
    });

    console.log('📋 Planos encontrados:', plans.length);
    plans.forEach(plan => {
      console.log(`   - ${plan.displayName}: R$ ${plan.price} (${plan.durationDays} dias) - Ativo: ${plan.isActive}`);
    });

    const activePlans = plans.filter(p => p.isActive);
    console.log('✅ Planos ativos:', activePlans.length);

    return NextResponse.json({
      success: true,
      totalPlans: plans.length,
      activePlans: activePlans.length,
      plans: plans.map(plan => ({
        id: plan.id,
        name: plan.name,
        displayName: plan.displayName,
        durationDays: plan.durationDays,
        price: plan.price,
        isActive: plan.isActive,
        features: plan.features
      }))
    });
  } catch (error) {
    console.error('❌ Erro ao verificar planos:', error);
    return NextResponse.json({ 
      error: 'Erro interno',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    }, { status: 500 });
  }
}