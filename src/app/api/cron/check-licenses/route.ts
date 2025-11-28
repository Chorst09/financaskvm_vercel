import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import {
  sendEmail,
  getLicenseExpiringEmailTemplate,
  getLicenseExpiredEmailTemplate,
} from '@/lib/email';

// Esta rota deve ser chamada por um cron job (ex: Vercel Cron, GitHub Actions, etc)
// Você pode proteger com um token secreto
export async function GET(request: Request) {
  try {
    // Verificar token de autorização (opcional mas recomendado)
    const authHeader = request.headers.get('authorization');
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const now = new Date();
    const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    // 1. Verificar licenças expirando em 7 dias
    const licensesExpiringSoon = await prisma.user.findMany({
      where: {
        licenseStatus: 'active',
        licenseExpiry: {
          gte: now,
          lte: sevenDaysFromNow,
        },
      },
      select: {
        id: true,
        name: true,
        email: true,
        licenseExpiry: true,
      },
    });

    for (const user of licensesExpiringSoon) {
      if (user.licenseExpiry) {
        const daysRemaining = Math.ceil(
          (user.licenseExpiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
        );
        
        await sendEmail({
          to: user.email,
          subject: `⚠️ Sua licença expira em ${daysRemaining} ${daysRemaining === 1 ? 'dia' : 'dias'}`,
          html: getLicenseExpiringEmailTemplate(user.name || 'Usuário', daysRemaining),
        });
      }
    }

    // 2. Verificar licenças expirando em 30 dias
    const licensesExpiring30Days = await prisma.user.findMany({
      where: {
        licenseStatus: 'active',
        licenseExpiry: {
          gte: sevenDaysFromNow,
          lte: thirtyDaysFromNow,
        },
      },
      select: {
        id: true,
        name: true,
        email: true,
        licenseExpiry: true,
      },
    });

    for (const user of licensesExpiring30Days) {
      if (user.licenseExpiry) {
        const daysRemaining = Math.ceil(
          (user.licenseExpiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
        );
        
        // Enviar apenas se for exatamente 30 dias
        if (daysRemaining === 30) {
          await sendEmail({
            to: user.email,
            subject: '⚠️ Sua licença expira em 30 dias',
            html: getLicenseExpiringEmailTemplate(user.name || 'Usuário', 30),
          });
        }
      }
    }

    // 3. Verificar e atualizar licenças expiradas
    const expiredLicenses = await prisma.user.findMany({
      where: {
        licenseStatus: 'active',
        licenseExpiry: {
          lt: now,
        },
      },
      select: {
        id: true,
        name: true,
        email: true,
      },
    });

    for (const user of expiredLicenses) {
      // Atualizar status
      await prisma.user.update({
        where: { id: user.id },
        data: { licenseStatus: 'expired' },
      });

      // Enviar email
      await sendEmail({
        to: user.email,
        subject: '❌ Sua licença expirou',
        html: getLicenseExpiredEmailTemplate(user.name || 'Usuário'),
      });
    }

    // 4. Verificar trials expirando
    const trialsExpiringSoon = await prisma.user.findMany({
      where: {
        licenseStatus: 'trial',
        trialEndsAt: {
          gte: now,
          lte: sevenDaysFromNow,
        },
      },
      select: {
        id: true,
        name: true,
        email: true,
        trialEndsAt: true,
      },
    });

    for (const user of trialsExpiringSoon) {
      if (user.trialEndsAt) {
        const daysRemaining = Math.ceil(
          (user.trialEndsAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
        );
        
        await sendEmail({
          to: user.email,
          subject: `⚠️ Seu trial expira em ${daysRemaining} ${daysRemaining === 1 ? 'dia' : 'dias'}`,
          html: getLicenseExpiringEmailTemplate(user.name || 'Usuário', daysRemaining),
        });
      }
    }

    // 5. Verificar e atualizar trials expirados
    const expiredTrials = await prisma.user.findMany({
      where: {
        licenseStatus: 'trial',
        trialEndsAt: {
          lt: now,
        },
      },
      select: {
        id: true,
        name: true,
        email: true,
      },
    });

    for (const user of expiredTrials) {
      // Atualizar status
      await prisma.user.update({
        where: { id: user.id },
        data: { licenseStatus: 'expired' },
      });

      // Enviar email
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
