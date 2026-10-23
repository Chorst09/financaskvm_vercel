import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import bcrypt from 'bcryptjs';

import { authOptions } from '@/lib/auth-unified';
import { executeD1, queryD1All, queryD1One } from '@/lib/d1-client';

async function ensureAdminBySessionEmail(email?: string | null) {
  if (!email) return null;
  const currentUser = await queryD1One(
    `SELECT id, role FROM users WHERE LOWER(email) = LOWER(?) LIMIT 1`,
    [email]
  );
  if (!currentUser || currentUser.role !== 'admin') return null;
  return currentUser;
}

export async function GET(_request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const currentUser = await ensureAdminBySessionEmail(session.user.email);
    if (!currentUser) {
      return NextResponse.json({ error: 'Acesso negado' }, { status: 403 });
    }

    const users = await queryD1All(
      `SELECT id, email, name, role, status, createdAt, updatedAt
       FROM users
       ORDER BY datetime(createdAt) DESC`
    );

    return NextResponse.json({ users });
  } catch (error) {
    console.error('Erro ao listar usuários (D1):', error);
    return NextResponse.json({ error: 'Erro ao listar usuários' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const currentUser = await ensureAdminBySessionEmail(session.user.email);
    if (!currentUser) {
      return NextResponse.json({ error: 'Acesso negado' }, { status: 403 });
    }

    const { email, name, password, role, status } = await request.json();

    if (!email || !password) {
      return NextResponse.json({ error: 'Email e senha são obrigatórios' }, { status: 400 });
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    const existingUser = await queryD1One(
      `SELECT id FROM users WHERE LOWER(email) = LOWER(?) LIMIT 1`,
      [normalizedEmail]
    );

    if (existingUser) {
      return NextResponse.json({ error: 'Email já cadastrado' }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    const created = await executeD1(
      `INSERT INTO users (
         id, email, name, password, role, status, createdAt, updatedAt
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, normalizedEmail, name || null, hashedPassword, role || 'user', status || 'active', now, now]
    );

    if (!created.success) {
      throw new Error(created.error || 'Erro ao criar usuário');
    }

    const user = await queryD1One(
      `SELECT id, email, name, role, status, createdAt
       FROM users
       WHERE id = ?
       LIMIT 1`,
      [id]
    );

    return NextResponse.json({ user }, { status: 201 });
  } catch (error) {
    console.error('Erro ao criar usuário (D1):', error);
    return NextResponse.json({ error: 'Erro ao criar usuário' }, { status: 500 });
  }
}
