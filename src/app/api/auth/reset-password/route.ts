import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';

import { executeD1, queryD1One } from '@/lib/d1-client';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const token = searchParams.get('token');

    if (!token) {
      return NextResponse.json({ error: 'Token é obrigatório', valid: false }, { status: 400 });
    }

    const user = await queryD1One(
      `SELECT id, email, resetToken, resetTokenExpiry
       FROM users
       WHERE resetToken = ?
         AND datetime(resetTokenExpiry) > datetime(?)
       LIMIT 1`,
      [token, new Date().toISOString()]
    );

    if (!user) {
      return NextResponse.json({ error: 'Token inválido ou expirado', valid: false }, { status: 400 });
    }

    return NextResponse.json({ valid: true, email: user.email });
  } catch (error) {
    console.error('Erro ao validar token (D1):', error);
    return NextResponse.json({ error: 'Erro interno do servidor', valid: false }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { token, password } = await request.json();

    if (!token || !password) {
      return NextResponse.json({ error: 'Token e senha são obrigatórios' }, { status: 400 });
    }

    if (password.length < 6) {
      return NextResponse.json({ error: 'Senha deve ter no mínimo 6 caracteres' }, { status: 400 });
    }

    const user = await queryD1One(
      `SELECT id
       FROM users
       WHERE resetToken = ?
         AND datetime(resetTokenExpiry) > datetime(?)
       LIMIT 1`,
      [token, new Date().toISOString()]
    );

    if (!user) {
      return NextResponse.json({ error: 'Token inválido ou expirado' }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const updated = await executeD1(
      `UPDATE users
       SET password = ?, resetToken = NULL, resetTokenExpiry = NULL, updatedAt = ?
       WHERE id = ?`,
      [hashedPassword, new Date().toISOString(), user.id]
    );

    if (!updated.success) {
      throw new Error(updated.error || 'Erro ao redefinir senha');
    }

    return NextResponse.json({ message: 'Senha redefinida com sucesso' });
  } catch (error) {
    console.error('Erro ao redefinir senha (D1):', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}
