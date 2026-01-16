import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { sendEmail } from '@/lib/email';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Não autenticado' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { email } = body;

    if (!email) {
      return NextResponse.json(
        { error: 'Email é obrigatório' },
        { status: 400 }
      );
    }

    console.log('🧪 TESTE: Enviando email de convite simples...');
    console.log('   Para:', email);
    console.log('   De:', session.user.name);

    // Usar EXATAMENTE o mesmo padrão que funciona no registro
    const subject = `${session.user.name} convidou você para acessar suas finanças`;
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #3b82f6; color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
            .button { display: inline-block; background: #3b82f6; color: white; padding: 15px 40px; text-decoration: none; border-radius: 8px; margin: 20px 0; font-weight: bold; }
            .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🤝 Convite de Teste</h1>
            </div>
            <div class="content">
              <p>Olá!</p>
              <p><strong>${session.user.name}</strong> convidou você para acessar suas finanças no Finanças Zen.</p>
              <p>Este é um email de teste para verificar se o envio está funcionando.</p>
              <div style="text-align: center;">
                <a href="https://financas-neon.vercel.app" class="button">Acessar Sistema</a>
              </div>
              <p>Se você recebeu este email, significa que o sistema de envio está funcionando corretamente!</p>
              <p>Atenciosamente,<br>Equipe Finanças Zen</p>
            </div>
            <div class="footer">
              <p>© ${new Date().getFullYear()} Finanças Zen. Todos os direitos reservados.</p>
            </div>
          </div>
        </body>
      </html>
    `;

    console.log('📤 Enviando via sendEmail (mesmo método do registro)...');
    
    try {
      const result = await sendEmail({
        to: email,
        subject,
        html
      });

      console.log('✅ Email de teste enviado com sucesso!');
      console.log('   Resultado:', result);

      return NextResponse.json({
        success: true,
        message: 'Email de teste enviado com sucesso',
        result
      });

    } catch (emailError: any) {
      console.error('❌ Erro ao enviar email:', emailError);
      return NextResponse.json({
        success: false,
        error: emailError.message || 'Erro ao enviar email',
        details: emailError
      }, { status: 500 });
    }

  } catch (error: any) {
    console.error('❌ Erro geral:', error);
    return NextResponse.json(
      { 
        success: false,
        error: error.message || 'Erro ao processar requisição'
      },
      { status: 500 }
    );
  }
}
