import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';

import { authOptions } from '@/lib/auth-d1';
import { executeD1, queryD1One } from '@/lib/d1-client';

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    }

    if ((session.user as any).role !== 'admin') {
      return NextResponse.json({ error: 'Sem permissão' }, { status: 403 });
    }

    const { id } = await params;
    const body = await request.json();

    const { displayName, price, durationDays, features } = body;

    const updated = await executeD1(
      `UPDATE license_plans
       SET displayName = ?, price = ?, durationDays = ?, features = ?, updatedAt = ?
       WHERE id = ?`,
      [
        displayName,
        parseFloat(String(price)),
        parseInt(String(durationDays), 10),
        JSON.stringify(Array.isArray(features) ? features : []),
        new Date().toISOString(),
        id,
      ]
    );

    if (!updated.success) {
      throw new Error(updated.error || 'Erro ao atualizar plano');
    }

    const updatedPlan = await queryD1One(
      `SELECT id, name, displayName, durationDays, price, features, isActive, createdAt, updatedAt
       FROM license_plans
       WHERE id = ?`,
      [id]
    );

    return NextResponse.json({
      ...updatedPlan,
      features:
        typeof updatedPlan?.features === 'string'
          ? JSON.parse(updatedPlan.features)
          : updatedPlan?.features || [],
    });
  } catch (error) {
    console.error('Erro ao atualizar plano (D1):', error);
    return NextResponse.json({ error: 'Erro ao atualizar plano' }, { status: 500 });
  }
}
