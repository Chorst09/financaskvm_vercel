import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';

import { authOptions } from '@/lib/auth-unified';
import { executeD1, queryD1All, queryD1One } from '@/lib/d1-client';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user || (session.user as any).role !== 'admin') {
      return NextResponse.json({ error: 'Acesso negado - apenas admins' }, { status: 403 });
    }

    const correctPlans = [
      {
        name: '30_days',
        displayName: '30 Dias',
        durationDays: 30,
        price: 29.9,
        features: [
          'Acesso completo por 30 dias',
          'Backup automático no Google Drive',
          'Suporte por email',
          'Todas as funcionalidades',
        ],
      },
      {
        name: '90_days',
        displayName: '90 Dias',
        durationDays: 90,
        price: 82.5,
        features: [
          'Acesso completo por 90 dias',
          'Backup automático no Google Drive',
          'Suporte prioritário',
          'Todas as funcionalidades',
          'Economia: R$ 2,40/mês',
        ],
      },
      {
        name: '180_days',
        displayName: '180 Dias',
        durationDays: 180,
        price: 152.4,
        features: [
          'Acesso completo por 180 dias',
          'Backup automático no Google Drive',
          'Suporte prioritário',
          'Todas as funcionalidades',
          'Economia: R$ 4,50/mês',
        ],
      },
      {
        name: '365_days',
        displayName: '365 Dias',
        durationDays: 365,
        price: 286.8,
        features: [
          'Acesso completo por 365 dias',
          'Backup automático no Google Drive',
          'Suporte VIP',
          'Todas as funcionalidades',
          'Economia: R$ 6,00/mês',
          '🏆 Melhor Preço',
        ],
      },
    ];

    const results: any[] = [];

    for (const planData of correctPlans) {
      const existingPlan = await queryD1One(
        `SELECT id FROM license_plans WHERE name = ? LIMIT 1`,
        [planData.name]
      );

      const now = new Date().toISOString();

      if (existingPlan?.id) {
        const updated = await executeD1(
          `UPDATE license_plans
           SET displayName = ?, durationDays = ?, price = ?, features = ?, isActive = ?, updatedAt = ?
           WHERE id = ?`,
          [
            planData.displayName,
            planData.durationDays,
            planData.price,
            JSON.stringify(planData.features),
            1,
            now,
            existingPlan.id,
          ]
        );

        if (!updated.success) {
          throw new Error(updated.error || `Falha ao atualizar ${planData.name}`);
        }

        results.push({ action: 'updated', planName: planData.name });
      } else {
        const id = crypto.randomUUID();
        const created = await executeD1(
          `INSERT INTO license_plans (
             id, name, displayName, durationDays, price, features, isActive, createdAt, updatedAt
           ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            id,
            planData.name,
            planData.displayName,
            planData.durationDays,
            planData.price,
            JSON.stringify(planData.features),
            1,
            now,
            now,
          ]
        );

        if (!created.success) {
          throw new Error(created.error || `Falha ao criar ${planData.name}`);
        }

        results.push({ action: 'created', planName: planData.name });
      }
    }

    const finalPlansRaw = await queryD1All(
      `SELECT id, name, displayName, durationDays, price, features, isActive
       FROM license_plans
       WHERE isActive = 1
       ORDER BY durationDays ASC`
    );

    const finalPlans = finalPlansRaw.map((plan: any) => ({
      ...plan,
      features: typeof plan.features === 'string' ? JSON.parse(plan.features) : plan.features || [],
      isActive: Boolean(plan.isActive),
    }));

    return NextResponse.json({
      success: true,
      message: 'Planos atualizados com sucesso',
      results,
      finalPlans,
    });
  } catch (error) {
    console.error('Erro ao atualizar planos (D1):', error);
    return NextResponse.json(
      {
        error: 'Erro interno do servidor',
        details: error instanceof Error ? error.message : 'Erro desconhecido',
      },
      { status: 500 }
    );
  }
}
