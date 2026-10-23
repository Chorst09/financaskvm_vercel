import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';

import { authOptions } from '@/lib/auth-unified';
import { queryD1One } from '@/lib/d1-client';

export async function GET(_request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        {
          error: 'Não autorizado',
          sessionExists: !!session,
          userExists: !!session?.user,
          userIdExists: !!session?.user?.id,
        },
        { status: 401 }
      );
    }

    const userExists = await queryD1One(
      `SELECT id, email, name, role, status
       FROM users
       WHERE id = ?
       LIMIT 1`,
      [session.user.id]
    );

    if (!userExists) {
      return NextResponse.json(
        {
          error: 'Usuário não encontrado',
          sessionUserId: session.user.id,
        },
        { status: 400 }
      );
    }

    const [bankAccountsRow, creditCardsRow, vehiclesRow, transactionsRow, forecastsRow] =
      await Promise.all([
        queryD1One('SELECT COUNT(*) as count FROM bank_accounts WHERE userId = ?', [session.user.id]),
        queryD1One('SELECT COUNT(*) as count FROM credit_cards WHERE userId = ?', [session.user.id]),
        queryD1One('SELECT COUNT(*) as count FROM vehicles WHERE userId = ?', [session.user.id]),
        queryD1One('SELECT COUNT(*) as count FROM transactions WHERE userId = ?', [session.user.id]),
        queryD1One('SELECT COUNT(*) as count FROM forecast_items WHERE userId = ?', [session.user.id]),
      ]);

    return NextResponse.json({
      success: true,
      session: {
        userId: session.user.id,
        email: session.user.email,
        name: session.user.name,
        role: (session.user as any)?.role,
      },
      user: userExists,
      dataCounts: {
        bankAccounts: Number(bankAccountsRow?.count || 0),
        creditCards: Number(creditCardsRow?.count || 0),
        vehicles: Number(vehiclesRow?.count || 0),
        transactions: Number(transactionsRow?.count || 0),
        forecasts: Number(forecastsRow?.count || 0),
      },
    });
  } catch (error: any) {
    console.error('Erro test-session (D1):', error);
    return NextResponse.json(
      {
        error: 'Erro interno',
        details: error?.message,
        stack: error?.stack,
      },
      { status: 500 }
    );
  }
}
