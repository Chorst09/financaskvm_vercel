import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';

import { queryD1, executeD1 } from '@/lib/d1-client';
import { generateResetPasswordEmail } from '@/lib/email-templates';

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json({ error: 'Email é obrigatório' }, { status: 400 });
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    const userResult = await queryD1(
      `SELECT id, email, name
       FROM users
       WHERE LOWER(email) = LOWER(?)
       LIMIT 1`,
      [normalizedEmail]
    );

    if (!userResult.success) {
      console.error('[FORGOT-PASSWORD] Database query failed:', userResult.error);
      return NextResponse.json({
        message: 'Se o email estiver cadastrado, você receberá as instruções para redefinir sua senha.',
      });
    }

    const user = userResult.results?.[0];

    if (!user) {
      return NextResponse.json({
        message: 'Se o email estiver cadastrado, você receberá as instruções para redefinir sua senha.',
      });
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenExpiry = new Date(Date.now() + 3600000).toISOString();

    const updated = await executeD1(
      `UPDATE users
       SET resetToken = ?, resetTokenExpiry = ?, updatedAt = ?
       WHERE id = ?`,
      [resetToken, resetTokenExpiry, new Date().toISOString(), user.id]
    );

    if (!updated.success) {
      throw new Error(updated.error || 'Erro ao salvar token de reset');
    }

    const resetUrl = `${process.env.NEXTAUTH_URL}/auth/reset-password?token=${resetToken}`;

    const resendApiKey = process.env.RESEND_API_KEY;
    if (
      resendApiKey &&
      resendApiKey !== 'sua_chave_resend_aqui' &&
      resendApiKey !== 're_123456789_exemplo' &&
      !resendApiKey.startsWith('re_SuaChave')
    ) {
      try {
        const { Resend } = await import('resend');
        const resend = new Resend(resendApiKey);

        const userAgent = request.headers.get('user-agent') || undefined;
        const emailHtml = generateResetPasswordEmail({
          userName: user.name || undefined,
          resetUrl,
          expiryTime: '1 hora',
          userAgent,
          timestamp: new Date(),
        });

        await resend.emails.send({
          from: process.env.RESEND_FROM_EMAIL || 'Finanças Zen <onboarding@resend.dev>',
          to: user.email,
          subject: '🔐 Redefinir senha - Finanças Zen',
          html: emailHtml,
          tags: [
            { name: 'category', value: 'password-reset' },
            { name: 'user-type', value: user.name ? 'registered' : 'anonymous' },
          ],
        });
      } catch (emailError: any) {
        console.error('Erro ao enviar email de reset (D1):', emailError);
        return NextResponse.json({
          message: 'Se o email estiver cadastrado, você receberá as instruções para redefinir sua senha.',
          ...(process.env.NODE_ENV === 'development' && {
            debug: {
              token: resetToken,
              resetUrl,
              emailError: emailError?.message,
              emailSent: false,
              resendConfigured: true,
            },
          }),
        });
      }
    }

    return NextResponse.json({
      message: 'Se o email estiver cadastrado, você receberá as instruções para redefinir sua senha.',
      ...(process.env.NODE_ENV === 'development' && {
        debug: {
          token: resetToken,
          resetUrl,
          emailSent: !!resendApiKey && !resendApiKey.startsWith('re_SuaChave'),
        },
      }),
    });
  } catch (error) {
    console.error('Erro na API forgot-password (D1):', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}
