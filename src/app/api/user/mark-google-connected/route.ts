import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';

import { authOptions } from '@/lib/auth-unified';
import { executeD1 } from '@/lib/d1-client';

export async function POST(_request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    }

    const userId = (session.user as any).id;

    const updated = await executeD1(
      `UPDATE users
       SET googleDriveConnected = 1, updatedAt = ?
       WHERE id = ?`,
      [new Date().toISOString(), userId]
    );

    if (!updated.success) {
      throw new Error(updated.error || 'Erro ao atualizar usuário');
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Erro ao marcar Google Drive como conectado (D1):', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}
