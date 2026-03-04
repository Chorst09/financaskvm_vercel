import { NextResponse } from 'next/server';

import { executeD1, queryD1All } from '@/lib/d1-client';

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
        `SELECT id, name, displayName, durationDays, price, features, isActive, createdAt, updatedAt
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
            `SELECT id, name, displayName, durationDays, price, '[]' as features, isActive, createdAt, updatedAt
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

    return response;
  } catch (error) {
    console.error('Erro ao buscar planos (D1):', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const data = await request.json();

    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    let created = await executeD1(
      `INSERT INTO license_plans (
         id, name, displayName, durationDays, price, features, isActive, createdAt, updatedAt
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        data.name,
        data.displayName,
        data.durationDays,
        data.price,
        JSON.stringify(data.features || []),
        data.isActive === false ? 0 : 1,
        now,
        now,
      ]
    );

    if (!created.success && created.error?.toLowerCase().includes('no such column')) {
      created = await executeD1(
        `INSERT INTO license_plans (
           id, name, displayName, durationDays, price, isActive, createdAt, updatedAt
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          id,
          data.name,
          data.displayName,
          data.durationDays,
          data.price,
          data.isActive === false ? 0 : 1,
          now,
          now,
        ]
      );
    }

    if (!created.success && created.error?.toLowerCase().includes('no such table')) {
      return NextResponse.json(
        { error: 'Schema de planos não inicializado no D1' },
        { status: 503 }
      );
    }

    if (!created.success) {
      throw new Error(created.error || 'Erro ao criar plano');
    }

    return NextResponse.json(
      normalizePlan({
        id,
        name: data.name,
        displayName: data.displayName,
        durationDays: data.durationDays,
        price: data.price,
        features: data.features || [],
        isActive: data.isActive === false ? 0 : 1,
        createdAt: now,
        updatedAt: now,
      })
    );
  } catch (error) {
    console.error('Erro ao criar plano (D1):', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}
