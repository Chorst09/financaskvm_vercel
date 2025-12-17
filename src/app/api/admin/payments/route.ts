import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || (session.user as any).role !== 'admin') {
      return NextResponse.json(
        { error: 'Não autorizado' },
        { status: 403 }
      );
    }

    // Buscar todas as licenças com informações de pagamento
    const licenses = await prisma.license.findMany({
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        plan: {
          select: {
            displayName: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    // Transformar em formato de pagamentos
    const payments = licenses.map(license => ({
      id: license.id,
      userId: license.userId,
      userName: license.user.name || 'Sem nome',
      userEmail: license.user.email,
      planName: license.plan.displayName,
      amount: license.paymentAmount,
      status: license.paymentStatus,
      paymentDate: license.paymentDate?.toISOString() || license.createdAt.toISOString(),
      expiryDate: license.expiryDate.toISOString(),
      paymentMethod: 'Mercado Pago', // Pode ser expandido no futuro
      transactionId: license.licenseKey,
    }));

    // Calcular estatísticas
    const stats = {
      totalRevenue: licenses
        .filter(l => l.paymentStatus === 'paid')
        .reduce((sum, l) => sum + l.paymentAmount, 0),
      totalPayments: licenses.length,
      pendingPayments: licenses.filter(l => l.paymentStatus === 'pending').length,
      activeSubscriptions: licenses.filter(l => 
        l.status === 'active' && 
        l.expiryDate > new Date()
      ).length,
    };

    return NextResponse.json({
      payments,
      stats,
    });

  } catch (error) {
    console.error('Erro ao buscar pagamentos:', error);
    return NextResponse.json(
      { error: 'Erro ao buscar pagamentos' },
      { status: 500 }
    );
  }
}
