import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';

import { authOptions } from '@/lib/auth-unified';
import { executeD1, queryD1One } from '@/lib/d1-client';

export async function POST(_request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const existingUser = await queryD1One(
      `SELECT id, email, name, role, status, createdAt, updatedAt
       FROM users
       WHERE id = ?
       LIMIT 1`,
      [session.user.id]
    );

    if (existingUser) {
      return NextResponse.json({
        success: true,
        message: 'Usuário já existe',
        user: existingUser,
      });
    }

    const now = new Date().toISOString();
    const insert = await executeD1(
      `INSERT INTO users (
         id, email, name, role, status, createdAt, updatedAt, emailVerified
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        session.user.id,
        (session.user.email || 'chorstconsult@gmail.com').trim().toLowerCase(),
        session.user.name || 'Carlos Horst',
        'user',
        'active',
        now,
        now,
        now,
      ]
    );

    if (!insert.success) {
      throw new Error(insert.error || 'Falha ao criar usuário');
    }

    const newUser = await queryD1One(
      `SELECT id, email, name, role, status, createdAt, updatedAt
       FROM users
       WHERE id = ?
       LIMIT 1`,
      [session.user.id]
    );

    return NextResponse.json({
      success: true,
      message: 'Usuário criado com sucesso',
      user: newUser,
    });
  } catch (error: any) {
    console.error('Erro ao criar usuário (D1):', error);
    return NextResponse.json(
      {
        error: 'Erro ao criar usuário',
        details: error?.message || 'Erro interno',
      },
      { status: 500 }
    );
  }
}
