import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';

import { authOptions } from '@/lib/auth-d1';
import { queryD1One } from '@/lib/d1-client';

export async function GET(_request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ isFirstLogin: false });
    }

    const userId = (session.user as any).id;

    const user = await queryD1One(
      `SELECT createdAt, googleDriveConnected
       FROM users
       WHERE id = ?
       LIMIT 1`,
      [userId]
    );

    if (!user) {
      return NextResponse.json({ isFirstLogin: false });
    }

    const isFirstLogin = !Boolean(user.googleDriveConnected);

    return NextResponse.json({ isFirstLogin });
  } catch (error) {
    console.error('Erro ao verificar primeiro login (D1):', error);
    return NextResponse.json({ isFirstLogin: false });
  }
}
