import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json(
        { error: 'Email é obrigatório' },
        { status: 400 }
      );
    }

    console.log('🧪 Iniciando teste de email...');
    console.log('📧 Email destino:', email);
    
    // Verificar configuração
    const resendApiKey = process.env.RESEND_API_KEY;
    const fromEmail = process.env.RESEND_FROM_EMAIL;
    
    console.log('🔑 RESEND_API_KEY:', resendApiKey ? `${resendApiKey.substring(0, 10)}...` : 'NÃO CONFIGURADA');
    console.log('📨 RESEND_FROM_EMAIL:', fromEmail || 'NÃO CONFIGURADA');

    if (!resendApiKey || resendApiKey.startsWith('re_SuaChave')) {
      return NextResponse.json({
        error: 'Chave do Resend não configurada',
        debug: {
          hasApiKey: !!resendApiKey,
          apiKeyValid: resendApiKey && !resendApiKey.startsWith('re_SuaChave'),
          fromEmail: fromEmail
        }
      }, { status: 400 });
    }

    try {
      console.log('📦 Importando Resend...');
      const { Resend } = await import('resend');
      
      console.log('🔧 Inicializando cliente Resend...');
      const resend = new Resend(resendApiKey);

      console.log('📧 Enviando email de teste...');
      const result = await resend.emails.send({
        from: fromEmail || 'Teste <onboarding@resend.dev>',
        to: email,
        subject: '🧪 Teste de Email - Finanças Zen',
        html: `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="UTF-8">
            <title>Teste de Email</title>
          </head>
          <body style="font-family: Arial, sans-serif; padding: 20px; background: #f5f5f5;">
            <div style="max-width: 600px; margin: 0 auto; background: white; padding: 30px; border-radius: 10px;">
              <h1 style="color: #333; text-align: center;">🧪 Teste de Email</h1>
              <p style="color: #666; font-size: 16px;">
                Este é um email de teste do sistema Finanças Zen.
              </p>
              <p style="color: #666; font-size: 16px;">
                <strong>Configuração:</strong><br>
                Remetente: ${fromEmail}<br>
                Destinatário: ${email}<br>
                Horário: ${new Date().toLocaleString('pt-BR')}
              </p>
              <div style="background: #f0f9ff; padding: 15px; border-radius: 5px; margin: 20px 0;">
                <p style="color: #0369a1; margin: 0;">
                  ✅ Se você recebeu este email, a configuração está funcionando!
                </p>
              </div>
            </div>
          </body>
          </html>
        `,
      });

      console.log('✅ Email enviado com sucesso!');
      console.log('📊 Resultado:', JSON.stringify(result, null, 2));

      return NextResponse.json({
        success: true,
        message: 'Email de teste enviado com sucesso!',
        debug: {
          emailId: result.data?.id,
          from: fromEmail,
          to: email,
          timestamp: new Date().toISOString(),
          resendResult: result
        }
      });

    } catch (emailError: any) {
      console.error('❌ Erro ao enviar email:', emailError);
      console.error('📋 Detalhes do erro:', {
        message: emailError.message,
        name: emailError.name,
        status: emailError.status,
        statusText: emailError.statusText
      });

      return NextResponse.json({
        error: 'Erro ao enviar email',
        debug: {
          errorMessage: emailError.message,
          errorName: emailError.name,
          errorStatus: emailError.status,
          hasApiKey: !!resendApiKey,
          fromEmail: fromEmail
        }
      }, { status: 500 });
    }

  } catch (error: any) {
    console.error('❌ Erro geral:', error);
    return NextResponse.json(
      { 
        error: 'Erro interno do servidor',
        debug: {
          message: error.message
        }
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    message: 'API de teste de email ativa',
    endpoints: {
      test: 'POST /api/test-email',
      usage: 'Envie { "email": "seu@email.com" }'
    }
  });
}