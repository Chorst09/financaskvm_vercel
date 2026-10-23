import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';

import { authOptions } from '@/lib/auth-unified';
import { executeD1, queryD1One } from '@/lib/d1-client';

export async function PATCH(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    }

    const { name, image } = await request.json();

    if (!name && !image) {
      return NextResponse.json(
        { error: 'Pelo menos um campo deve ser fornecido' },
        { status: 400 }
      );
    }

    if (image && !String(image).startsWith('data:image/')) {
      return NextResponse.json({ error: 'Formato de imagem inválido' }, { status: 400 });
    }

    const fields: string[] = [];
    const values: any[] = [];

    if (name !== undefined) {
      fields.push('name = ?');
      values.push(name);
    }

    if (image !== undefined) {
      fields.push('image = ?');
      values.push(image);
    }

    fields.push('updatedAt = ?');
    values.push(new Date().toISOString());
    values.push((session.user as any).id);

    const updated = await executeD1(
      `UPDATE users SET ${fields.join(', ')} WHERE id = ?`,
      values
    );

    if (!updated.success) {
      throw new Error(updated.error || 'Erro ao atualizar perfil');
    }

    const updatedUser = await queryD1One(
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

    return NextResponse.json({
      success: true,
      user: {
        ...updatedUser,
        imageUrl: updatedUser?.image,
      },
    });
  } catch (error) {
    console.error('Erro ao atualizar perfil (D1):', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}
