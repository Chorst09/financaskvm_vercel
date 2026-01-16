import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { sendEmail } from '@/lib/email';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        { error: 'Não autenticado' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { toEmail } = body;

    const emailToSend = toEmail || session.user.email;

    // Verificar se RESEND_API_KEY está configurada
    if (!process.env.RESEND_API_KEY) {
      return NextResponse.json({
        success: false,
        error: 'RESEND_API_KEY não está configurada',
        message: 'Configure a variável de ambiente RESEND_API_KEY para enviar emails',
        configured: false
      });
    }

    // Tentar enviar email de teste
    try {
      await sendEmail({
        to: emailToSend,
        subject: 'Teste de Email - Finanças Zen',
        html: `
          <!DOCTYPE html>
          <html>
            <head>
              <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
                .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
                .success-box { background: #d1fae5; border: 2px solid #10b981; padding: 20px; border-radius: 8px; margin: 20px 0; text-align: center; }
                .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 14px; }
              </style>
            </head>
            <body>
              <div class="container">
                <div class="header">
                  <h1>✅ Email de Teste</h1>
                </div>
                <div class="content">
                  <div class="success-box">
                    <h2 style="color: #065f46; margin-top: 0;">🎉 Sucesso!</h2>
                    <p style="font-size: 18px; color: #065f46; margin: 15px 0;">
                      O sistema de emails está funcionando corretamente!
                    </p>
                  </div>
                  <p>Este é um email de teste enviado pelo sistema Finanças Zen.</p>
                  <p>Se você recebeu este email, significa que:</p>
                  <ul>
                    <li>✅ A API Key do Resend está configurada corretamente</li>
                    <li>✅ O sistema de envio de emails está funcionando</li>
                    <li>✅ Os emails de compartilhamento devem funcionar normalmente</li>
                  </ul>
                  <p><strong>Data/Hora:</strong> ${new Date().toLocaleString('pt-BR')}</p>
                  <p>Atenciosamente,<br>Equipe Finanças Zen</p>
                </div>
                <div class="footer">
                  <p>© ${new Date().getFullYear()} Finanças Zen. Todos os direitos reservados.</p>
                </div>
              </div>
            </body>
          </html>
        `
      });

      return NextResponse.json({
        success: true,
        message: `Email de teste enviado com sucesso para ${emailToSend}`,
        configured: true,
        sentTo: emailToSend
      });

    } catch (emailError: any) {
      console.error('Erro ao enviar email de teste:', emailError);
      return NextResponse.json({
        success: false,
        error: emailError.message || 'Erro ao enviar email',
        message: 'Verifique se a RESEND_API_KEY está correta',
        configured: true,
        details: emailError
      }, { status: 500 });
    }

  } catch (error: any) {
    console.error('Erro no teste de email:', error);
    return NextResponse.json(
      { 
        success: false,
        error: error.message || 'Erro ao testar email',
        configured: !!process.env.RESEND_API_KEY
      },
      { status: 500 }
    );
  }
}
