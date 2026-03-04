import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';

import { authOptions } from '@/lib/auth-d1';
import { importBackupData } from '@/lib/backup-d1';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json(
        { error: 'Não autenticado. Por favor, faça login novamente.' },
        { status: 401 }
      );
    }

    const userId = (session.user as any).id;

    if (!userId) {
      return NextResponse.json(
        { error: 'Sessão inválida. Por favor, faça login novamente.' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const backupData = body.backupData;

    if (!backupData) {
      return NextResponse.json({ error: 'Dados do backup não fornecidos' }, { status: 400 });
    }

    const results = await importBackupData(userId, { data: backupData }, { clearExisting: false });

    return NextResponse.json({
      success: true,
      message: 'Dados restaurados com sucesso do arquivo JSON',
      results,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Erro no upload-and-restore (D1):', error);
    return NextResponse.json(
      {
        error: 'Erro interno durante restauração',
        details: error instanceof Error ? error.message : 'Erro desconhecido',
      },
      { status: 500 }
    );
  }
}
