import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// API pública para planos - não requer autenticação
export async function GET() {
  try {
    console.log('🔍 PUBLIC API: Buscando planos ativos...');
    
    const plans = await prisma.licensePlan.findMany({
      where: { isActive: true },
      orderBy: { durationDays: 'asc' },
      select: {
        id: true,
        name: true,
        displayName: true,
        durationDays: true,
        price: true,
        features: true,
        isActive: true
      }
    });

    console.log(`📋 PUBLIC API: ${plans.length} planos encontrados`);
    plans.forEach(plan => {
      console.log(`   - ${plan.displayName}: R$ ${plan.price.toFixed(2)} (${plan.durationDays} dias)`);
    });

    // Adicionar headers para evitar cache e CORS
    const response = NextResponse.json(plans);
    response.headers.set('Cache-Control', 'no-cache, no-store, must-revalidate');
    response.headers.set('Pragma', 'no-cache');
    response.headers.set('Expires', '0');
    response.headers.set('Access-Control-Allow-Origin', '*');
    response.headers.set('Access-Control-Allow-Methods', 'GET');
    response.headers.set('Access-Control-Allow-Headers', 'Content-Type');
    
    return response;
  } catch (error) {
    console.error('❌ PUBLIC API: Erro ao buscar planos:', error);
    return NextResponse.json({ 
      error: 'Erro interno',
      message: 'Não foi possível carregar os planos'
    }, { status: 500 });
  }
}