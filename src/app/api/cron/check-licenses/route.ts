import { NextResponse } from 'next/server';

import {
  getLicenseExpiredEmailTemplate,
  getLicenseExpiringEmailTemplate,
  sendEmail,
} from '@/lib/email';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request) {
  try {
    const authHeader = request.headers.get('authorization');
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const now = new Date();
    const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    const userSelect = {
      id: true,
      name: true,
      email: true,
      licenseExpiry: true,
      trialEndsAt: true,
    } as const;

    const [
      licensesExpiringSoon,
      licensesExpiring30Days,
      expiredLicenses,
      trialsExpiringSoon,
      expiredTrials,
    ] = await Promise.all([
      prisma.user.findMany({
        where: {
          licenseStatus: 'active',
          licenseExpiry: { gte: now, lte: sevenDaysFromNow },
        },
        select: userSelect,
      }),
      prisma.user.findMany({
        where: {
          licenseStatus: 'active',
          licenseExpiry: { gt: sevenDaysFromNow, lte: thirtyDaysFromNow },
        },
        select: userSelect,
      }),
      prisma.user.findMany({
        where: {
          licenseStatus: 'active',
          licenseExpiry: { lt: now },
        },
        select: userSelect,
      }),
      prisma.user.findMany({
        where: {
          status: 'active',
          licenseStatus: 'trial',
          trialEndsAt: { gte: now, lte: sevenDaysFromNow },
        },
        select: userSelect,
      }),
      prisma.user.findMany({
        where: {
          status: 'active',
          licenseStatus: 'trial',
          OR: [
            { trialEndsAt: { lt: now } },
            { trialEndsAt: null },
          ],
        },
        select: userSelect,
      }),
    ]);

    for (const user of licensesExpiringSoon) {
      if (user.licenseExpiry) {
        const daysRemaining = Math.ceil(
          (new Date(user.licenseExpiry).getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
        );

        await sendEmail({
          to: user.email,
          subject: `⚠️ Sua licença expira em ${daysRemaining} ${daysRemaining === 1 ? 'dia' : 'dias'}`,
          html: getLicenseExpiringEmailTemplate(user.name || 'Usuário', daysRemaining),
        });
      }
    }

    for (const user of licensesExpiring30Days) {
      if (user.licenseExpiry) {
        const daysRemaining = Math.ceil(
          (new Date(user.licenseExpiry).getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
        );

        if (daysRemaining === 30) {
          await sendEmail({
            to: user.email,
            subject: '⚠️ Sua licença expira em 30 dias',
            html: getLicenseExpiringEmailTemplate(user.name || 'Usuário', 30),
          });
        }
      }
    }

    for (const user of expiredLicenses) {
      await prisma.user.update({
        where: { id: user.id },
        data: { licenseStatus: 'expired', updatedAt: now },
      });

      await sendEmail({
        to: user.email,
        subject: '❌ Sua licença expirou',
        html: getLicenseExpiredEmailTemplate(user.name || 'Usuário'),
      });
    }

    for (const user of trialsExpiringSoon) {
      if (user.trialEndsAt) {
        const daysRemaining = Math.ceil(
          (new Date(user.trialEndsAt).getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
        );

        await sendEmail({
          to: user.email,
          subject: `⚠️ Seu trial expira em ${daysRemaining} ${daysRemaining === 1 ? 'dia' : 'dias'}`,
          html: getLicenseExpiringEmailTemplate(user.name || 'Usuário', daysRemaining),
        });
      }
    }

    for (const user of expiredTrials) {
      await prisma.user.update({
        where: { id: user.id },
        data: { licenseStatus: 'expired', updatedAt: now },
      });

      await sendEmail({
        to: user.email,
        subject: '❌ Seu trial expirou',
        html: getLicenseExpiredEmailTemplate(user.name || 'Usuário'),
      });
    }

    return NextResponse.json({
      success: true,
      processed: {
        licensesExpiringSoon: licensesExpiringSoon.length,
        licensesExpiring30Days: licensesExpiring30Days.length,
        expiredLicenses: expiredLicenses.length,
        trialsExpiringSoon: trialsExpiringSoon.length,
        expiredTrials: expiredTrials.length,
      },
    });
  } catch (error) {
    console.error('Erro ao verificar licenças:', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}
