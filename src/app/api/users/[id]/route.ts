import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import bcrypt from 'bcryptjs';

import { authOptions } from '@/lib/auth-unified';
import { executeD1, queryD1One } from '@/lib/d1-client';

async function ensureAdminBySessionEmail(email?: string | null) {
  if (!email) return null;
  const currentUser = await queryD1One(
    `SELECT id, role FROM users WHERE LOWER(email) = LOWER(?) LIMIT 1`,
    [email]
  );
  if (!currentUser || currentUser.role !== 'admin') return null;
  return currentUser;
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const currentUser = await ensureAdminBySessionEmail(session.user.email);
    if (!currentUser) {
      return NextResponse.json({ error: 'Acesso negado' }, { status: 403 });
    }

    const { id: userId } = await params;
    const { name, role, status, password } = await request.json();

    const fields: string[] = [];
    const values: any[] = [];

    if (name !== undefined) {
      fields.push('name = ?');
      values.push(name);
    }
    if (role !== undefined) {
      fields.push('role = ?');
      values.push(role);
    }
    if (status !== undefined) {
      fields.push('status = ?');
      values.push(status);
    }
    if (password) {
      fields.push('password = ?');
      values.push(await bcrypt.hash(password, 10));
    }

    if (fields.length === 0) {
      return NextResponse.json({ error: 'Nenhum campo para atualizar' }, { status: 400 });
    }

    fields.push('updatedAt = ?');
    values.push(new Date().toISOString());
    values.push(userId);

    const updated = await executeD1(
      `UPDATE users SET ${fields.join(', ')} WHERE id = ?`,
      values
    );

    if (!updated.success) {
      throw new Error(updated.error || 'Erro ao atualizar usuário');
    }

    const user = await queryD1One(
      `SELECT id, email, name, role, status, updatedAt
       FROM users
       WHERE id = ?
       LIMIT 1`,
      [userId]
    );

    if (!user) {
      return NextResponse.json({ error: 'Usuário não encontrado' }, { status: 404 });
    }

    return NextResponse.json({ user });
  } catch (error) {
    console.error('Erro ao atualizar usuário (D1):', error);
    return NextResponse.json({ error: 'Erro ao atualizar usuário' }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const currentUser = await ensureAdminBySessionEmail(session.user.email);
    if (!currentUser) {
      return NextResponse.json({ error: 'Acesso negado' }, { status: 403 });
    }

    const { id: userId } = await params;

    if (currentUser.id === userId) {
      return NextResponse.json(
        { error: 'Você não pode deletar sua própria conta' },
        { status: 400 }
      );
    }

    const deleted = await executeD1(`DELETE FROM users WHERE id = ?`, [userId]);

    if (!deleted.success) {
      throw new Error(deleted.error || 'Erro ao deletar usuário');
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Erro ao deletar usuário (D1):', error);
    return NextResponse.json({ error: 'Erro ao deletar usuário' }, { status: 500 });
  }
}
