import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';

import { authOptions } from '@/lib/auth-d1';
import { buildUserBackup } from '@/lib/backup-d1';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json(
        {
          error: 'Não autenticado',
          message: 'Você precisa estar logado para fazer backup. Faça login e tente novamente.',
        },
        { status: 401 }
      );
    }

    const userId = (session.user as any).id;
    const userEmail = session.user.email;

    if (!userId) {
      return NextResponse.json(
        {
          error: 'Sessão inválida',
          message: 'Sua sessão está corrompida. Faça logout e login novamente.',
        },
        { status: 401 }
      );
    }

    const backup = await buildUserBackup(userId, userEmail || null, 'database-direct', session.user.name);

    const date = new Date().toISOString().split('T')[0];
    return new NextResponse(JSON.stringify(backup, null, 2), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Content-Disposition': `attachment; filename="financas-zen-backup-${date}.json"`,
      },
    });
  } catch (error) {
    console.error('Erro ao criar backup (D1):', error);
    return NextResponse.json(
      {
        error: 'Erro ao criar backup',
        details: error instanceof Error ? error.message : 'Erro desconhecido',
      },
      { status: 500 }
    );
  }
}
