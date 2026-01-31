import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { generateResetPasswordEmail } from '@/lib/email-templates';
import crypto from 'crypto';

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json(
        { error: 'Email é obrigatório' },
        { status: 400 }
      );
    }

    // Verificar se o usuário existe
    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        name: true,
      }
    });

    // Por segurança, sempre retornamos sucesso, mesmo se o email não existir
    if (!user) {
      return NextResponse.json({
        message: 'Se o email estiver cadastrado, você receberá as instruções para redefinir sua senha.'
      });
    }

    // Gerar token de reset
    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenExpiry = new Date(Date.now() + 3600000); // 1 hora

    // Salvar token no banco
    await prisma.user.update({
      where: { email },
      data: {
        resetToken,
        resetTokenExpiry,
      },
    });

    const resetUrl = `${process.env.NEXTAUTH_URL}/auth/reset-password?token=${resetToken}`;

    // Para desenvolvimento, vamos retornar o token no console
    console.log(`🔑 Token de reset para ${email}: ${resetToken}`);
    console.log(`🔗 Link de reset: ${resetUrl}`);

    // Tentar enviar email se o Resend estiver configurado
    const resendApiKey = process.env.RESEND_API_KEY;
    if (resendApiKey && resendApiKey !== 'sua_chave_resend_aqui' && resendApiKey !== 're_123456789_exemplo' && !resendApiKey.startsWith('re_SuaChave')) {
      try {
        const { Resend } = await import('resend');
        const resend = new Resend(resendApiKey);
        
        // Extrair informações do User-Agent para personalização
        const userAgent = request.headers.get('user-agent') || undefined;
        
        // Gerar email HTML com template profissional e IA
        const emailHtml = generateResetPasswordEmail({
          userName: user.name || undefined,
          resetUrl,
          expiryTime: '1 hora',
          userAgent,
          timestamp: new Date()
        });

        await resend.emails.send({
          from: process.env.RESEND_FROM_EMAIL || 'Finanças Zen <onboarding@resend.dev>',
          to: email,
          subject: '🔐 Redefinir senha - Finanças Zen',
          html: emailHtml,
          // Tags para analytics no Resend
          tags: [
            { name: 'category', value: 'password-reset' },
            { name: 'user-type', value: user.name ? 'registered' : 'anonymous' }
          ]
        });
        
        console.log(`📧 Email enviado com sucesso para ${email}`);
        console.log(`🤖 Template com IA aplicado (User-Agent: ${userAgent ? 'detectado' : 'não disponível'})`);
      } catch (emailError) {
        console.error('❌ Erro ao enviar email:', emailError);
        
        // Log detalhado do erro para debug
        if (emailError instanceof Error) {
          console.error('📋 Detalhes do erro:', {
            message: emailError.message,
            name: emailError.name,
            stack: emailError.stack?.split('\n')[0]
          });
        }
        
        console.log(`⚠️ Email não enviado, mas token foi gerado: ${resetToken}`);
        
        // Em caso de erro no email, ainda retornamos sucesso para não revelar se o email existe
        return NextResponse.json({
          message: 'Se o email estiver cadastrado, você receberá as instruções para redefinir sua senha.',
          ...(process.env.NODE_ENV === 'development' && { 
            debug: { 
              token: resetToken,
              resetUrl,
              emailError: emailError.message,
              emailSent: false,
              resendConfigured: true
            }
          })
        });
      }
    } else {
      console.log('⚠️ Resend não configurado corretamente. Token gerado apenas no console.');
      console.log('💡 Configure RESEND_API_KEY com uma chave válida do Resend');
    }

    return NextResponse.json({
      message: 'Se o email estiver cadastrado, você receberá as instruções para redefinir sua senha.',
      // Em desenvolvimento, incluir o token para facilitar testes
      ...(process.env.NODE_ENV === 'development' && { 
        debug: { 
          token: resetToken,
          resetUrl,
          emailSent: !!resendApiKey && !resendApiKey.startsWith('re_SuaChave')
        }
      })
    });

  } catch (error) {
    console.error('❌ Erro na API forgot-password:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}