import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';

import { authOptions } from '@/lib/auth-d1';
import { importBackupData } from '@/lib/backup-d1';
import { queryD1One } from '@/lib/d1-client';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const userId = (session.user as any).id;

    const userExists = await queryD1One(
      `SELECT id, email, name
       FROM users
       WHERE id = ?
       LIMIT 1`,
      [userId]
    );

    if (!userExists) {
      return NextResponse.json(
        {
          error:
            'Usuário não encontrado. Por favor, faça logout e login novamente para atualizar sua sessão.',
        },
        { status: 400 }
      );
    }

    const data = await request.json();

    if (!data || typeof data !== 'object') {
      return NextResponse.json({ error: 'Dados inválidos' }, { status: 400 });
    }

    const stats = await importBackupData(userId, data, { clearExisting: false });

    return NextResponse.json({
      success: true,
      message: 'Dados importados com sucesso!',
      results: {
        categories: stats.categories,
        bankAccounts: stats.bankAccounts,
        creditCards: stats.creditCards,
        transactions: stats.transactions,
        forecastItems: stats.forecasts,
        financialGoals: stats.financialGoals,
        goalContributions: stats.goalContributions,
        investments: stats.investments,
        vehicles: stats.vehicles,
        vehicleExpenses: stats.vehicleExpenses,
        renovations: stats.renovations,
        travels: stats.travels,
        errors: stats.errors.length > 0 ? stats.errors : undefined,
      },
    });
  } catch (error) {
    console.error('Erro ao importar dados (D1):', error);
    return NextResponse.json(
      {
        error: 'Erro ao importar dados',
        details: error instanceof Error ? error.message : 'Erro desconhecido',
      },
      { status: 500 }
    );
  }
}
