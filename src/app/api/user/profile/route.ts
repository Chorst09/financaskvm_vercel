import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';

import { authOptions } from '@/lib/auth-unified';
import { queryD1One } from '@/lib/d1-client';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    }

    const user = await queryD1One(
      `SELECT
         id,
         name,
         email,
         image,
         role,
         status,
         licenseStatus,
         licenseExpiry,
         trialEndsAt,
         createdAt
       FROM users
       WHERE id = ?
       LIMIT 1`,
      [(session.user as any).id]
    );

    if (!user) {
      return NextResponse.json({ error: 'Usuário não encontrado' }, { status: 404 });
    }

    return NextResponse.json({
      ...user,
      imageUrl: user.image,
    });
  } catch (error) {
    console.error('Erro ao buscar perfil (D1):', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}
