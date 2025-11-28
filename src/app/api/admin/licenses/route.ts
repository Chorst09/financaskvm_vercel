import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { randomBytes } from 'crypto';

// Gerar chave de licença única
function generateLicenseKey(): string {
  const prefix = 'FZ'; // Finanças Zen
  const random = randomBytes(8).toString('hex').toUpperCase();
  return `${prefix}-${random.slice(0, 4)}-${random.slice(4, 8)}-${random.slice(8, 12)}`;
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

    const [licenses, total] = await Promise.all([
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

    return NextResponse.json({
      licenses,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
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

    // Buscar o plano
    const plan = await prisma.licensePlan.findUnique({
      where: { id: planId },
    });

    if (!plan) {
      return NextResponse.json({ error: 'Plano não encontrado' }, { status: 404 });
    }

    // Calcular data de expiração
    const startDate = new Date();
    const expiryDate = new Date(startDate.getTime() + (plan.durationDays * 24 * 60 * 60 * 1000));

    // Criar licença
    const license = await prisma.license.create({
      data: {
        userId,
        planId,
        licenseKey: generateLicenseKey(),
        startDate,
        expiryDate,
        paymentAmount: paymentAmount || plan.price,
        paymentStatus: 'paid',
        paymentDate: new Date(),
        notes,
      },
      include: {
        user: { select: { name: true, email: true } },
        plan: { select: { displayName: true } },
      },
    });

    // Atualizar status do usuário
    await prisma.user.update({
      where: { id: userId },
      data: {
        licenseStatus: 'active',
        licenseExpiry: expiryDate,
        status: 'active', // Aprovar usuário automaticamente
      },
    });

    return NextResponse.json(license);
  } catch (error) {
    console.error('Erro ao criar licença:', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}
