import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';

import { authOptions } from '@/lib/auth-unified';
import { executeD1, queryD1One } from '@/lib/d1-client';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    }

    const { image, name } = await request.json();

    if (!image) {
      return NextResponse.json({ error: 'Imagem é obrigatória' }, { status: 400 });
    }

    if (!String(image).startsWith('data:image/')) {
      return NextResponse.json({ error: 'Formato de imagem inválido' }, { status: 400 });
    }

    const fields = ['image = ?'];
    const values: any[] = [image];

    if (name) {
      fields.push('name = ?');
      values.push(name);
    }

    fields.push('updatedAt = ?');
    values.push(new Date().toISOString());
    values.push((session.user as any).id);

    const updated = await executeD1(
      `UPDATE users SET ${fields.join(', ')} WHERE id = ?`,
      values
    );

    if (!updated.success) {
      throw new Error(updated.error || 'Erro ao salvar imagem');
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
    console.error('Erro ao fazer upload da foto de perfil (D1):', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}
