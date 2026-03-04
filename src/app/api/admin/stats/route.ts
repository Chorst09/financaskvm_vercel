import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';

import { authOptions } from '@/lib/auth-d1';
import { queryD1All } from '@/lib/d1-client';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user || (session.user as any).role !== 'admin') {
      return NextResponse.json({ error: 'Acesso negado' }, { status: 403 });
    }

    const [users, licenses] = await Promise.all([
      queryD1All(
        `SELECT id, status, licenseStatus, createdAt
         FROM users`
      ),
      queryD1All(
        `SELECT id, status, paymentStatus, paymentAmount, expiryDate, createdAt
         FROM licenses`
      ),
    ]);

    const now = new Date();
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const stats = {
      users: {
        total: users.length,
        active: users.filter((u: any) => u.status === 'active').length,
        pending: users.filter((u: any) => u.status === 'pending').length,
        suspended: users.filter((u: any) => u.status === 'suspended').length,
        byLicenseStatus: {
          trial: users.filter((u: any) => u.licenseStatus === 'trial').length,
          active: users.filter((u: any) => u.licenseStatus === 'active').length,
          expired: users.filter((u: any) => u.licenseStatus === 'expired').length,
        },
      },
      licenses: {
        total: licenses.length,
        active: licenses.filter((l: any) => l.status === 'active').length,
        expired: licenses.filter((l: any) => l.status === 'expired').length,
        cancelled: licenses.filter((l: any) => l.status === 'cancelled').length,
        expiringIn30Days: licenses.filter((l: any) => {
          const expiryDate = new Date(l.expiryDate);
          return l.status === 'active' && expiryDate <= thirtyDaysFromNow;
        }).length,
      },
      revenue: {
        total: licenses
          .filter((l: any) => l.paymentStatus === 'paid')
          .reduce((sum: number, l: any) => sum + Number(l.paymentAmount || 0), 0),
        monthly: licenses
          .filter((l: any) => {
            const date = new Date(l.createdAt);
            return (
              l.paymentStatus === 'paid' &&
              date.getMonth() === currentMonth &&
              date.getFullYear() === currentYear
            );
          })
          .reduce((sum: number, l: any) => sum + Number(l.paymentAmount || 0), 0),
        pending: licenses
          .filter((l: any) => l.paymentStatus === 'pending')
          .reduce((sum: number, l: any) => sum + Number(l.paymentAmount || 0), 0),
      },
      growth: {
        newUsersThisMonth: users.filter((u: any) => {
          const date = new Date(u.createdAt);
          return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
        }).length,
        newLicensesThisMonth: licenses.filter((l: any) => {
          const date = new Date(l.createdAt);
          return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
        }).length,
      },
    };

    return NextResponse.json(stats);
  } catch (error) {
    console.error('Erro ao buscar estatísticas (D1):', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}
