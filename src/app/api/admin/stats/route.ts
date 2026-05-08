import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-unified';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || (session.user as any).role !== 'admin') {
      return NextResponse.json({ error: 'Acesso negado' }, { status: 403 });
    }

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    const [totalUsers, activeUsers, pendingUsers, newUsersThisMonth] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { status: 'active' } }),
      prisma.user.count({ where: { status: 'pending' } }),
      prisma.user.count({ where: { createdAt: { gte: startOfMonth } } }),
    ]);

    // Licenças (pode não existir)
    let licensesStats = { total: 0, active: 0, expired: 0, expiringIn30Days: 0, newThisMonth: 0 };
    let revenueStats = { total: 0, monthly: 0, pending: 0 };

    try {
      const [totalLicenses, activeLicenses, expiredLicenses, expiringLicenses, newLicenses] = await Promise.all([
        prisma.license.count(),
        prisma.license.count({ where: { status: 'active' } }),
        prisma.license.count({ where: { status: 'expired' } }),
        prisma.license.count({ where: { status: 'active', expiryDate: { lte: thirtyDaysFromNow } } }),
        prisma.license.count({ where: { createdAt: { gte: startOfMonth } } }),
      ]);
      licensesStats = { total: totalLicenses, active: activeLicenses, expired: expiredLicenses, expiringIn30Days: expiringLicenses, newThisMonth: newLicenses };
    } catch (e) { /* tabela pode não existir */ }

    return NextResponse.json({
      users: {
        total: totalUsers,
        active: activeUsers,
        pending: pendingUsers,
        suspended: totalUsers - activeUsers - pendingUsers,
        byLicenseStatus: { trial: 0, active: activeUsers, expired: 0 },
      },
      licenses: licensesStats,
      revenue: revenueStats,
      growth: {
        newUsersThisMonth,
        newLicensesThisMonth: licensesStats.newThisMonth,
      },
    });
  } catch (error) {
    console.error('Erro ao buscar estatísticas:', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}
