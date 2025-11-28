import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    }

    const licenses = await prisma.license.findMany({
      where: { userId: (session.user as any).id },
      include: {
        plan: {
          select: {
            displayName: true,
            durationDays: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(licenses);
  } catch (error) {
    console.error('Erro ao buscar licenças:', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}
