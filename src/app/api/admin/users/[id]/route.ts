import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-d1';
import { findUserByEmail, findUserById, hashPassword } from '@/lib/d1-auth-adapter';
import { executeD1, queryD1One } from '@/lib/d1-client';
import { z } from 'zod';

const updateUserSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres').optional(),
  email: z.string().email('Email inválido').optional(),
  password: z.string().min(6, 'Senha deve ter pelo menos 6 caracteres').optional(),
  role: z.enum(['user', 'admin', 'director']).optional(),
  status: z.enum(['active', 'pending', 'suspended', 'rejected']).optional(),
  licenseStatus: z.enum(['trial', 'active', 'expired', 'suspended', 'inactive']).optional(),
});

async function requireAdmin() {
  const session = await getServerSession(authOptions);
  const email = session?.user?.email || null;
  const userId = session?.user?.id || null;

  if (!email && !userId) {
    return { ok: false as const, response: NextResponse.json({ error: 'Não autenticado' }, { status: 401 }) };
  }

  const user =
    (userId ? await findUserById(userId) : null) ||
    (email ? await findUserByEmail(email) : null);

  if (!user || user.role !== 'admin') {
    return { ok: false as const, response: NextResponse.json({ error: 'Acesso negado' }, { status: 403 }) };
  }

  return { ok: true as const, user };
}

function withLicenseDefaults(user: any) {
  return {
    ...user,
    licenseStatus: 'active',
    licenseExpiry: null,
    trialEndsAt: null,
  };
}

async function getUserById(id: string) {
  return queryD1One(
    `SELECT id, name, email, role, status, createdAt, updatedAt
     FROM users
     WHERE id = ?`,
    [id]
  );
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdmin();
    if (!auth.ok) return auth.response;

    const { id: userId } = await params;
    if (!userId) {
      return NextResponse.json({ error: 'ID do usuário é obrigatório' }, { status: 400 });
    }

    if (userId === auth.user.id) {
      return NextResponse.json({ error: 'Não é possível alterar seu próprio status' }, { status: 400 });
    }

    const body = await request.json();
    const status = body?.status as string | undefined;
    if (!status) {
      return NextResponse.json({ error: 'Nenhum status fornecido para atualização' }, { status: 400 });
    }

    const existing = await getUserById(userId);
    if (!existing) {
      return NextResponse.json({ error: 'Usuário não encontrado' }, { status: 404 });
    }

    await executeD1(
      'UPDATE users SET status = ?, updatedAt = ? WHERE id = ?',
      [status, new Date().toISOString(), userId]
    );

    const updated = await getUserById(userId);
    return NextResponse.json(withLicenseDefaults(updated));
  } catch (error) {
    console.error('Erro ao atualizar status do usuário (D1):', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdmin();
    if (!auth.ok) return auth.response;

    const { id: userId } = await params;
    if (!userId) {
      return NextResponse.json({ error: 'ID do usuário é obrigatório' }, { status: 400 });
    }

    const body = await request.json();
    const validated = updateUserSchema.parse(body);

    const existing = await getUserById(userId);
    if (!existing) {
      return NextResponse.json({ error: 'Usuário não encontrado' }, { status: 404 });
    }

    if (validated.email && validated.email !== existing.email) {
      const emailTaken = await findUserByEmail(validated.email.trim().toLowerCase());
      if (emailTaken) {
        return NextResponse.json({ error: 'Já existe um usuário com este email' }, { status: 400 });
      }
    }

    const fields: string[] = [];
    const values: any[] = [];

    if (validated.name !== undefined) {
      fields.push('name = ?');
      values.push(validated.name);
    }
    if (validated.email !== undefined) {
      fields.push('email = ?');
      values.push(validated.email.trim().toLowerCase());
    }
    if (validated.role !== undefined) {
      fields.push('role = ?');
      values.push(validated.role);
    }
    if (validated.status !== undefined) {
      fields.push('status = ?');
      values.push(validated.status);
    }
    if (validated.password) {
      fields.push('password = ?');
      values.push(await hashPassword(validated.password));
    }

    if (fields.length === 0) {
      return NextResponse.json({ error: 'Nenhum campo para atualizar' }, { status: 400 });
    }

    fields.push('updatedAt = ?');
    values.push(new Date().toISOString());
    values.push(userId);

    await executeD1(
      `UPDATE users SET ${fields.join(', ')} WHERE id = ?`,
      values
    );

    const updated = await getUserById(userId);
    return NextResponse.json(withLicenseDefaults(updated));
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Dados inválidos', details: error.errors }, { status: 400 });
    }

    console.error('Erro ao editar usuário (D1):', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdmin();
    if (!auth.ok) return auth.response;

    const { id: userId } = await params;
    if (!userId) {
      return NextResponse.json({ error: 'ID do usuário é obrigatório' }, { status: 400 });
    }

    if (userId === auth.user.id) {
      return NextResponse.json({ error: 'Não é possível excluir seu próprio usuário' }, { status: 400 });
    }

    const result = await executeD1('DELETE FROM users WHERE id = ?', [userId]);
    if (!result.success || !result.changes) {
      return NextResponse.json({ error: 'Usuário não encontrado' }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Erro ao excluir usuário (D1):', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}
