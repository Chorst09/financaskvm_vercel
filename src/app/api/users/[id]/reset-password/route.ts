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

export async function POST(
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
    const { newPassword } = await request.json();

    if (!newPassword || newPassword.length < 6) {
      return NextResponse.json(
        { error: 'Senha deve ter no mínimo 6 caracteres' },
        { status: 400 }
      );
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    const updated = await executeD1(
      `UPDATE users SET password = ?, updatedAt = ? WHERE id = ?`,
      [hashedPassword, new Date().toISOString(), userId]
    );

    if (!updated.success) {
      throw new Error(updated.error || 'Erro ao resetar senha');
    }

    return NextResponse.json({ success: true, message: 'Senha resetada com sucesso' });
  } catch (error) {
    console.error('Erro ao resetar senha (D1):', error);
    return NextResponse.json({ error: 'Erro ao resetar senha' }, { status: 500 });
  }
}
