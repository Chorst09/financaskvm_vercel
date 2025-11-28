import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user || (session.user as any).role !== 'admin') {
      return NextResponse.json({ error: 'Acesso negado' }, { status: 403 });
    }

    // Buscar dados
    const [users, licenses] = await Promise.all([
      prisma.user.findMany({
        select: {
          id: true,
          status: true,
          licenseStatus: true,
          createdAt: true,
        },
      }),
      prisma.license.findMany({
        select: {
          id: true,
          status: true,
          paymentStatus: true,
          paymentAmount: true,
          expiryDate: true,
          createdAt: true,
        },
      }),
    ]);

    // Calcular estatísticas
    const now = new Date();
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const stats = {
      users: {
        total: users.length,
        active: users.filter((u) => u.status === 'active').length,
        pending: users.filter((u) => u.status === 'pending').length,
        suspended: users.filter((u) => u.status === 'suspended').length,
        byLicenseStatus: {
          trial: users.filter((u) => u.licenseStatus === 'trial').length,
          active: users.filter((u) => u.licenseStatus === 'active').length,
          expired: users.filter((u) => u.licenseStatus === 'expired').length,
        },
      },
      licenses: {
        total: licenses.length,
        active: licenses.filter((l) => l.status === 'active').length,
        expired: licenses.filter((l) => l.status === 'expired').length,
        cancelled: licenses.filter((l) => l.status === 'cancelled').length,
        expiringIn30Days: licenses.filter((l) => {
          const expiryDate = new Date(l.expiryDate);
          return l.status === 'active' && expiryDate <= thirtyDaysFromNow;
        }).length,
      },
      revenue: {
        total: licenses
          .filter((l) => l.paymentStatus === 'paid')
          .reduce((sum, l) => sum + l.paymentAmount, 0),
        monthly: licenses
          .filter((l) => {
            const date = new Date(l.createdAt);
            return (
              l.paymentStatus === 'paid' &&
              date.getMonth() === currentMonth &&
              date.getFullYear() === currentYear
            );
          })
          .reduce((sum, l) => sum + l.paymentAmount, 0),
        pending: licenses
          .filter((l) => l.paymentStatus === 'pending')
          .reduce((sum, l) => sum + l.paymentAmount, 0),
      },
      growth: {
        newUsersThisMonth: users.filter((u) => {
          const date = new Date(u.createdAt);
          return (
            date.getMonth() === currentMonth && date.getFullYear() === currentYear
          );
        }).length,
        newLicensesThisMonth: licenses.filter((l) => {
          const date = new Date(l.createdAt);
          return (
            date.getMonth() === currentMonth && date.getFullYear() === currentYear
          );
        }).length,
      },
    };

    return NextResponse.json(stats);
  } catch (error) {
    console.error('Erro ao buscar estatísticas:', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}
