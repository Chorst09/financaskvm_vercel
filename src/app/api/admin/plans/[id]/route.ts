import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-unified';
import { prisma } from '@/lib/prisma';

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

    const updated = await prisma.licensePlan.update({
      where: { id },
      data: {
        displayName,
        price: parseFloat(String(price)),
        durationDays: parseInt(String(durationDays), 10),
        features: Array.isArray(features) ? features : [],
      },
    });

    return NextResponse.json({
      ...updated,
      features: Array.isArray(updated.features) ? updated.features : [],
    });
  } catch (error) {
    console.error('Erro ao atualizar plano:', error);
    return NextResponse.json({ error: 'Erro ao atualizar plano' }, { status: 500 });
  }
}
