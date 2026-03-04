import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';

import { authOptions } from '@/lib/auth-d1';
import { importBackupData } from '@/lib/backup-d1';
import { queryD1One } from '@/lib/d1-client';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    }

    const userId = (session.user as any).id;

    if (!userId) {
      return NextResponse.json({ error: 'Sessão inválida' }, { status: 401 });
    }

    const user = await queryD1One(`SELECT id FROM users WHERE id = ? LIMIT 1`, [userId]);
    if (!user) {
      return NextResponse.json({ error: 'Usuário não encontrado' }, { status: 401 });
    }

    const body = await request.json();
    const clearExisting = Boolean(body?.clearExisting);

    const stats = await importBackupData(userId, body, { clearExisting });

    return NextResponse.json({
      success: true,
      message: 'Backup importado com sucesso',
      stats,
    });
  } catch (error) {
    console.error('Erro na importação de backup (D1):', error);
    return NextResponse.json(
      {
        error: 'Erro ao importar backup',
        details: error instanceof Error ? error.message : 'Erro desconhecido',
      },
      { status: 500 }
    );
  }
}
