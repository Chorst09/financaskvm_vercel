import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';

import { queryD1One } from '@/lib/d1-client';

export async function POST(request: NextRequest) {
  try {
    console.log('Simple login test (D1)...');

    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        {
          success: false,
          error: 'Email e senha são obrigatórios',
        },
        { status: 400 }
      );
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    const user = await queryD1One(
      `SELECT
         id,
         email,
         name,
         password,
         role,
         status,
         licenseStatus
       FROM users
       WHERE LOWER(email) = LOWER(?)
       LIMIT 1`,
      [normalizedEmail]
    );

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          error: 'Usuário não encontrado',
        },
        { status: 404 }
      );
    }

    if (!user.password) {
      return NextResponse.json(
        {
          success: false,
          error: 'Usuário não tem senha configurada',
        },
        { status: 400 }
      );
    }

    const isValidPassword = await bcrypt.compare(password, user.password);

    if (!isValidPassword) {
      return NextResponse.json(
        {
          success: false,
          error: 'Senha incorreta',
        },
        { status: 401 }
      );
    }

    if (user.status !== 'active') {
      return NextResponse.json(
        {
          success: false,
          error: `Usuário não está ativo. Status: ${user.status}`,
        },
        { status: 403 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Login realizado com sucesso!',
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        status: user.status,
        licenseStatus: user.licenseStatus,
      },
    });
  } catch (error) {
    console.error('Erro no login simples (D1):', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Erro desconhecido',
        details: error instanceof Error ? error.stack : undefined,
      },
      { status: 500 }
    );
  }
}
