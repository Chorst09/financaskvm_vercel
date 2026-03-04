import { NextResponse } from 'next/server';

import { queryD1All } from '@/lib/d1-client';

function normalizePlan(plan: any) {
  return {
    ...plan,
    features: typeof plan.features === 'string' ? JSON.parse(plan.features) : plan.features || [],
    isActive: Boolean(plan.isActive),
    price: Number(plan.price || 0),
    durationDays: Number(plan.durationDays || 0),
  };
}

export async function GET() {
  try {
    const plans = await queryD1All(
      `SELECT id, name, displayName, durationDays, price, features, isActive
       FROM license_plans
       WHERE isActive = 1
       ORDER BY durationDays ASC`
    );

    const response = NextResponse.json(plans.map(normalizePlan));
    response.headers.set('Cache-Control', 'no-cache, no-store, must-revalidate');
    response.headers.set('Pragma', 'no-cache');
    response.headers.set('Expires', '0');
    response.headers.set('Access-Control-Allow-Origin', '*');
    response.headers.set('Access-Control-Allow-Methods', 'GET');
    response.headers.set('Access-Control-Allow-Headers', 'Content-Type');

    return response;
  } catch (error) {
    console.error('Erro ao buscar planos públicos (D1):', error);
    return NextResponse.json(
      {
        error: 'Erro interno',
        message: 'Não foi possível carregar os planos',
      },
      { status: 500 }
    );
  }
}
