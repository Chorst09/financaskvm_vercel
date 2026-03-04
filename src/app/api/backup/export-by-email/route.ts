import { NextRequest, NextResponse } from 'next/server';

import { buildUserBackup } from '@/lib/backup-d1';
import { queryD1One } from '@/lib/d1-client';

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json({ error: 'Email não fornecido' }, { status: 400 });
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    const user = await queryD1One(
      `SELECT id, email, name
       FROM users
       WHERE LOWER(email) = LOWER(?)
       LIMIT 1`,
      [normalizedEmail]
    );

    if (!user) {
      return NextResponse.json({ error: 'Usuário não encontrado' }, { status: 404 });
    }

    const backup = await buildUserBackup(user.id, user.email, 'backup-by-email', user.name);

    const date = new Date().toISOString().split('T')[0];
    return new NextResponse(JSON.stringify(backup, null, 2), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Content-Disposition': `attachment; filename="financas-zen-backup-${date}.json"`,
      },
    });
  } catch (error) {
    console.error('Erro ao criar backup por email (D1):', error);
    return NextResponse.json(
      {
        error: 'Erro ao criar backup',
        details: error instanceof Error ? error.message : 'Erro desconhecido',
      },
      { status: 500 }
    );
  }
}
