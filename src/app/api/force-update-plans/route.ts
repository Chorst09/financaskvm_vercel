import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';

import { authOptions } from '@/lib/auth-unified';
import { executeD1, queryD1All } from '@/lib/d1-client';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user || (session.user as any).role !== 'admin') {
      return NextResponse.json({ error: 'Acesso negado - apenas admins' }, { status: 403 });
    }

    const updates = [
      {
        aliases: ['30_days'],
        durationAliases: [30],
        payload: {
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
      },
      {
        aliases: ['90_days', '12_months'],
        durationAliases: [90, 365],
        payload: {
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
      },
      {
        aliases: ['180_days', '24_months'],
        durationAliases: [180, 730],
        payload: {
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
      },
      {
        aliases: ['365_days', '36_months'],
        durationAliases: [365, 1095],
        payload: {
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
      },
    ];

    const summary: Array<{ plan: string; updated: number }> = [];

    for (const group of updates) {
      const placeholdersName = group.aliases.map(() => '?').join(', ');
      const placeholdersDuration = group.durationAliases.map(() => '?').join(', ');

      const allCandidates = await queryD1All(
        `SELECT id FROM license_plans
         WHERE name IN (${placeholdersName})
            OR durationDays IN (${placeholdersDuration})`,
        [...group.aliases, ...group.durationAliases]
      );

      let updatedCount = 0;
      const now = new Date().toISOString();

      for (const candidate of allCandidates) {
        const updated = await executeD1(
          `UPDATE license_plans
           SET name = ?, displayName = ?, durationDays = ?, price = ?, features = ?, isActive = 1, updatedAt = ?
           WHERE id = ?`,
          [
            group.payload.name,
            group.payload.displayName,
            group.payload.durationDays,
            group.payload.price,
            JSON.stringify(group.payload.features),
            now,
            candidate.id,
          ]
        );

        if (!updated.success) {
          throw new Error(updated.error || `Falha ao atualizar ${group.payload.name}`);
        }

        updatedCount += 1;
      }

      summary.push({ plan: group.payload.displayName, updated: updatedCount });
    }

    const finalPlansRaw = await queryD1All(
      `SELECT id, name, displayName, durationDays, price, features, isActive
       FROM license_plans
       WHERE isActive = 1
       ORDER BY durationDays ASC`
    );

    const finalPlans = finalPlansRaw.map((p: any) => ({
      id: p.id,
      name: p.name,
      displayName: p.displayName,
      durationDays: Number(p.durationDays || 0),
      price: Number(p.price || 0),
      features: typeof p.features === 'string' ? JSON.parse(p.features) : p.features || [],
      isActive: Boolean(p.isActive),
    }));

    return NextResponse.json({
      success: true,
      message: 'Planos atualizados com força bruta!',
      updates: summary,
      finalPlans,
    });
  } catch (error) {
    console.error('Erro no force-update de planos (D1):', error);
    return NextResponse.json(
      {
        error: 'Erro interno do servidor',
        details: error instanceof Error ? error.message : 'Erro desconhecido',
      },
      { status: 500 }
    );
  }
}
