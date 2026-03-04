import { NextResponse } from 'next/server';

import {
  getLicenseExpiredEmailTemplate,
  getLicenseExpiringEmailTemplate,
  sendEmail,
} from '@/lib/email';
import { executeD1, queryD1All } from '@/lib/d1-client';

export async function GET(request: Request) {
  try {
    const authHeader = request.headers.get('authorization');
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const now = new Date();
    const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    const [licensesExpiringSoon, licensesExpiring30Days, expiredLicenses, trialsExpiringSoon, expiredTrials] =
      await Promise.all([
        queryD1All(
          `SELECT id, name, email, licenseExpiry
           FROM users
           WHERE licenseStatus = 'active'
             AND datetime(licenseExpiry) >= datetime(?)
             AND datetime(licenseExpiry) <= datetime(?)`,
          [now.toISOString(), sevenDaysFromNow.toISOString()]
        ),
        queryD1All(
          `SELECT id, name, email, licenseExpiry
           FROM users
           WHERE licenseStatus = 'active'
             AND datetime(licenseExpiry) >= datetime(?)
             AND datetime(licenseExpiry) <= datetime(?)`,
          [sevenDaysFromNow.toISOString(), thirtyDaysFromNow.toISOString()]
        ),
        queryD1All(
          `SELECT id, name, email
           FROM users
           WHERE licenseStatus = 'active'
             AND datetime(licenseExpiry) < datetime(?)`,
          [now.toISOString()]
        ),
        queryD1All(
          `SELECT id, name, email, trialEndsAt
           FROM users
           WHERE licenseStatus = 'trial'
             AND datetime(trialEndsAt) >= datetime(?)
             AND datetime(trialEndsAt) <= datetime(?)`,
          [now.toISOString(), sevenDaysFromNow.toISOString()]
        ),
        queryD1All(
          `SELECT id, name, email
           FROM users
           WHERE licenseStatus = 'trial'
             AND datetime(trialEndsAt) < datetime(?)`,
          [now.toISOString()]
        ),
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
      await executeD1(
        `UPDATE users SET licenseStatus = 'expired', updatedAt = ? WHERE id = ?`,
        [new Date().toISOString(), user.id]
      );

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
      await executeD1(
        `UPDATE users SET licenseStatus = 'expired', updatedAt = ? WHERE id = ?`,
        [new Date().toISOString(), user.id]
      );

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
    console.error('Erro ao verificar licenças (D1):', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}
