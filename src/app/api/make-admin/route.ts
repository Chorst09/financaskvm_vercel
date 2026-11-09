import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';

import { authOptions } from '@/lib/auth-unified';
import { executeD1, queryD1One } from '@/lib/d1-client';
import { requireMaster, managementError } from '@/lib/tenancy/management';

export async function POST(_request: NextRequest) {
  try {
    // This diagnostic route must never let a family member become MASTER.
    await requireMaster();
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const now = new Date().toISOString();
    const updated = await executeD1(
      `UPDATE users
       SET role = ?, status = ?, updatedAt = ?
       WHERE id = ?`,
      ['admin', 'active', now, session.user.id]
    );

    if (!updated.success) {
      throw new Error(updated.error || 'Erro ao promover usuário');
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

    return NextResponse.json({
      success: true,
      message: 'Usuário promovido para administrador',
      user: {
        ...freshUser,
        needsRefresh: true,
      },
    });
  } catch (error) {
    return managementError(error);
  }
}
