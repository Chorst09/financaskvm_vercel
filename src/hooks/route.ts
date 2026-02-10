import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { generateCashFlowProjection } from '@/lib/planning-helpers';

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
  }
  const userId = session.user.id;

  try {
    // 1. Calcular saldo atual
    const accounts = await prisma.bankAccount.findMany({
      where: { userId },
    });
    const currentBalance = accounts.reduce((sum, acc) => sum + acc.balance, 0);

    // 2. Gerar nova projeção
    const projectionPoints = await generateCashFlowProjection(userId, currentBalance, 12);

    // 3. Limpar projeções antigas e salvar as novas (transacionalmente)
    await prisma.$transaction([
      prisma.cashFlowProjection.deleteMany({
        where: { userId },
      }),
      prisma.cashFlowProjection.createMany({
        data: projectionPoints.map(p => ({
          userId,
          date: new Date(p.date),
          projectedBalance: p.projectedBalance,
        })),
      }),
    ]);

    return NextResponse.json(projectionPoints);
  } catch (error) {
    console.error('Erro ao gerar projeção de fluxo de caixa:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}
