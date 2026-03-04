import { NextResponse } from 'next/server';

import { queryD1All } from '@/lib/d1-client';

function isMissingColumnError(error: unknown): boolean {
  const message = error instanceof Error ? error.message.toLowerCase() : '';
  return message.includes('no such column');
}

function isMissingTableError(error: unknown): boolean {
  const message = error instanceof Error ? error.message.toLowerCase() : '';
  return message.includes('no such table');
}

function parseFeatures(raw: any) {
  if (Array.isArray(raw)) return raw;
  if (typeof raw !== 'string') return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function normalizePlan(plan: any) {
  return {
    ...plan,
    features: parseFeatures(plan.features),
    isActive: Boolean(plan.isActive),
    price: Number(plan.price || 0),
    durationDays: Number(plan.durationDays || 0),
  };
}

export async function GET() {
  try {
    let plans: any[] = [];

    try {
      plans = await queryD1All(
        `SELECT id, name, displayName, durationDays, price, features, isActive
         FROM license_plans
         WHERE isActive = 1
         ORDER BY durationDays ASC`
      );
    } catch (error) {
      if (isMissingTableError(error)) {
        plans = [];
      } else if (!isMissingColumnError(error)) {
        throw error;
      } else {
        try {
          plans = await queryD1All(
            `SELECT id, name, displayName, durationDays, price, '[]' as features, isActive
             FROM license_plans
             WHERE isActive = 1
             ORDER BY durationDays ASC`
          );
        } catch (fallbackError) {
          if (isMissingTableError(fallbackError)) {
            plans = [];
          } else {
            throw fallbackError;
          }
        }
      }
    }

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
