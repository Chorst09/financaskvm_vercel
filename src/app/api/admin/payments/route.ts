import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-unified';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || (session.user as any).role !== 'admin') {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 403 });
    }

    // Verificar se a tabela licenses existe
    let licenses: any[] = [];
    try {
      licenses = await prisma.license.findMany({
        include: {
          user: { select: { name: true, email: true } },
          plan: { select: { displayName: true, price: true } },
        },
        orderBy: { createdAt: 'desc' },
      });
    } catch (e) {
      // Tabela pode não existir ainda
      console.warn('Tabela licenses não encontrada:', e);
      licenses = [];
    }

    const payments = licenses.map((license: any) => ({
      id: license.id,
      userId: license.userId,
      userName: license.user?.name || 'Sem nome',
      userEmail: license.user?.email,
      planName: license.plan?.displayName,
      amount: Number(license.paymentAmount ?? license.plan?.price ?? 0),
      status: license.paymentStatus || (license.status === 'pending' ? 'pending' : 'paid'),
      paymentDate: license.paymentDate || license.createdAt,
      expiryDate: license.expiryDate,
      paymentMethod: 'Mercado Pago',
      transactionId: license.licenseKey,
    }));

    const stats = {
      totalRevenue: payments
        .filter((p: any) => p.status === 'paid')
        .reduce((sum: number, p: any) => sum + Number(p.amount || 0), 0),
      totalPayments: licenses.length,
      pendingPayments: payments.filter((p: any) => p.status === 'pending').length,
      activeSubscriptions: licenses.filter(
        (l: any) => l.status === 'active' && l.expiryDate && new Date(l.expiryDate) > new Date()
      ).length,
    };

    return NextResponse.json({ payments, stats });
  } catch (error) {
    console.error('Erro ao buscar pagamentos:', error);
    return NextResponse.json({ error: 'Erro ao buscar pagamentos' }, { status: 500 });
  }
}
