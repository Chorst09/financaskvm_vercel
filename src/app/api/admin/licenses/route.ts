import { NextRequest, NextResponse } from 'next/server';
import { randomBytes } from 'crypto';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-unified';
import { prisma } from '@/lib/prisma';

function generateLicenseKey(): string {
  const random = randomBytes(8).toString('hex').toUpperCase();
  return `FZ-${random.slice(0, 4)}-${random.slice(4, 8)}-${random.slice(8, 12)}`;
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || (session.user as any).role !== 'admin') {
      return NextResponse.json({ error: 'Acesso negado' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const status = searchParams.get('status');
    const userId = searchParams.get('userId');

    const where: any = {};
    if (status) where.status = status;
    if (userId) where.userId = userId;

    let licenses: any[] = [];
    let total = 0;

    try {
      [licenses, total] = await Promise.all([
        prisma.license.findMany({
          where,
          include: {
            user: { select: { id: true, name: true, email: true } },
            plan: { select: { displayName: true, durationDays: true } },
          },
          orderBy: { createdAt: 'desc' },
          skip: (page - 1) * limit,
          take: limit,
        }),
        prisma.license.count({ where }),
      ]);
    } catch (e) {
      // Tabela pode não existir
    }

    return NextResponse.json({
      licenses: licenses.map((l: any) => ({
        id: l.id,
        userId: l.userId,
        planId: l.planId,
        licenseKey: l.licenseKey,
        status: l.status,
        startDate: l.startDate,
        expiryDate: l.expiryDate,
        autoRenew: Boolean(l.autoRenew),
        paymentStatus: l.paymentStatus,
        paymentAmount: Number(l.paymentAmount || 0),
        paymentDate: l.paymentDate,
        notes: l.notes,
        createdAt: l.createdAt,
        user: l.user,
        plan: l.plan,
      })),
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Erro ao buscar licenças:', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || (session.user as any).role !== 'admin') {
      return NextResponse.json({ error: 'Acesso negado' }, { status: 403 });
    }

    const data = await request.json();
    const { userId, planId, paymentAmount, notes } = data;

    const plan = await prisma.licensePlan.findUnique({ where: { id: planId } });
    if (!plan) {
      return NextResponse.json({ error: 'Plano não encontrado' }, { status: 404 });
    }

    const startDate = new Date();
    const expiryDate = new Date(startDate.getTime() + plan.durationDays * 24 * 60 * 60 * 1000);

    const license = await prisma.license.create({
      data: {
        userId,
        planId,
        licenseKey: generateLicenseKey(),
        status: 'active',
        startDate,
        expiryDate,
        autoRenew: false,
        paymentStatus: 'paid',
        paymentAmount: paymentAmount || plan.price,
        paymentDate: new Date(),
        notes: notes || null,
      },
      include: {
        user: { select: { id: true, name: true, email: true } },
        plan: { select: { displayName: true, durationDays: true } },
      },
    });

    // Atualizar status do usuário
    await prisma.user.update({
      where: { id: userId },
      data: { licenseStatus: 'active', licenseExpiry: expiryDate, status: 'active' },
    });

    return NextResponse.json(license);
  } catch (error) {
    console.error('Erro ao criar licença:', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}
