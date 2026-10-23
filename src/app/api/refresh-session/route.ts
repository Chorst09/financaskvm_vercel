import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';

import { authOptions } from '@/lib/auth-unified';
import { queryD1One } from '@/lib/d1-client';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const freshUser = await queryD1One(
      `SELECT
         id,
         email,
         name,
         role,
         status,
         licenseStatus,
         googleDriveConnected
       FROM users
       WHERE id = ?
       LIMIT 1`,
      [session.user.id]
    );

    if (!freshUser) {
      return NextResponse.json({ error: 'Usuário não encontrado' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      user: freshUser,
      message: 'Sessão atualizada. Por favor, recarregue a página.',
    });
  } catch (error) {
    console.error('Erro ao atualizar sessão (D1):', error);
    return NextResponse.json({ error: 'Erro ao atualizar sessão' }, { status: 500 });
  }
}
