// Sistema de envio de emails
// Você pode integrar com serviços como SendGrid, Resend, AWS SES, etc.

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
}

export async function sendEmail({ to, subject, html }: EmailOptions) {
  // TODO: Integrar com serviço de email
  console.log('📧 Email enviado:', { to, subject });
  
  // Exemplo com Resend (você precisa instalar: npm install resend)
  // import { Resend } from 'resend';
  // const resend = new Resend(process.env.RESEND_API_KEY);
  // await resend.emails.send({
  //   from: 'noreply@financaszen.com',
  //   to,
  //   subject,
  //   html,
  // });
}

export function getWelcomeEmailTemplate(name: string) {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
          .button { display: inline-block; background: #3b82f6; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎉 Bem-vindo ao Finanças Zen!</h1>
          </div>
          <div class="content">
            <p>Olá <strong>${name}</strong>,</p>
            <p>Sua conta foi criada com sucesso! Estamos felizes em tê-lo conosco.</p>
            <p>Sua conta está aguardando aprovação do administrador. Você receberá um email quando sua conta for aprovada.</p>
            <p>Você terá <strong>7 dias de trial gratuito</strong> para explorar todas as funcionalidades do sistema.</p>
            <p>Se tiver alguma dúvida, não hesite em entrar em contato conosco.</p>
            <p>Atenciosamente,<br>Equipe Finanças Zen</p>
          </div>
          <div class="footer">
            <p>© ${new Date().getFullYear()} Finanças Zen. Todos os direitos reservados.</p>
          </div>
        </div>
      </body>
    </html>
  `;
}

export function getApprovalEmailTemplate(name: string) {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
          .button { display: inline-block; background: #3b82f6; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>✅ Conta Aprovada!</h1>
          </div>
          <div class="content">
            <p>Olá <strong>${name}</strong>,</p>
            <p>Ótimas notícias! Sua conta foi aprovada pelo administrador.</p>
            <p>Agora você pode acessar o sistema e começar a gerenciar suas finanças.</p>
            <p>Você tem <strong>7 dias de trial gratuito</strong> para explorar todas as funcionalidades.</p>
            <a href="${process.env.NEXTAUTH_URL}/home" class="button">Acessar o Sistema</a>
            <p>Aproveite!</p>
            <p>Atenciosamente,<br>Equipe Finanças Zen</p>
          </div>
          <div class="footer">
            <p>© ${new Date().getFullYear()} Finanças Zen. Todos os direitos reservados.</p>
          </div>
        </div>
      </body>
    </html>
  `;
}

export function getLicenseExpiringEmailTemplate(name: string, daysRemaining: number) {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
          .button { display: inline-block; background: #3b82f6; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .alert { background: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>⚠️ Sua Licença Está Expirando</h1>
          </div>
          <div class="content">
            <p>Olá <strong>${name}</strong>,</p>
            <div class="alert">
              <strong>Atenção!</strong> Sua licença expira em <strong>${daysRemaining} ${daysRemaining === 1 ? 'dia' : 'dias'}</strong>.
            </div>
            <p>Para continuar usando o Finanças Zen sem interrupções, renove sua licença agora.</p>
            <p>Não perca o acesso a todas as funcionalidades que você ama:</p>
            <ul>
              <li>Gestão completa de finanças</li>
              <li>Relatórios detalhados</li>
              <li>Previsões financeiras</li>
              <li>E muito mais!</li>
            </ul>
            <a href="${process.env.NEXTAUTH_URL}/profile" class="button">Renovar Licença</a>
            <p>Se tiver alguma dúvida, estamos aqui para ajudar.</p>
            <p>Atenciosamente,<br>Equipe Finanças Zen</p>
          </div>
          <div class="footer">
            <p>© ${new Date().getFullYear()} Finanças Zen. Todos os direitos reservados.</p>
          </div>
        </div>
      </body>
    </html>
  `;
}

export function getLicenseExpiredEmailTemplate(name: string) {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
          .button { display: inline-block; background: #3b82f6; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .alert { background: #fee2e2; border-left: 4px solid #ef4444; padding: 15px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>❌ Sua Licença Expirou</h1>
          </div>
          <div class="content">
            <p>Olá <strong>${name}</strong>,</p>
            <div class="alert">
              <strong>Sua licença expirou!</strong> Você não poderá mais acessar o sistema até renovar.
            </div>
            <p>Sentimos sua falta! Renove sua licença agora e volte a ter acesso completo ao Finanças Zen.</p>
            <p>Escolha o plano que melhor se adequa às suas necessidades:</p>
            <ul>
              <li><strong>30 Dias</strong> - R$ 29,90</li>
              <li><strong>12 Meses</strong> - R$ 299,90 (mais popular)</li>
              <li><strong>24 Meses</strong> - R$ 499,90 (20% de desconto)</li>
              <li><strong>36 Meses</strong> - R$ 699,90 (30% de desconto)</li>
            </ul>
            <a href="${process.env.NEXTAUTH_URL}/license-expired" class="button">Renovar Agora</a>
            <p>Estamos aqui para ajudar se tiver alguma dúvida.</p>
            <p>Atenciosamente,<br>Equipe Finanças Zen</p>
          </div>
          <div class="footer">
            <p>© ${new Date().getFullYear()} Finanças Zen. Todos os direitos reservados.</p>
          </div>
        </div>
      </body>
    </html>
  `;
}

export function getNewLicenseEmailTemplate(name: string, licenseKey: string, expiryDate: Date) {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
          .license-box { background: white; border: 2px solid #3b82f6; padding: 20px; border-radius: 8px; margin: 20px 0; text-align: center; }
          .license-key { font-size: 20px; font-weight: bold; color: #3b82f6; letter-spacing: 2px; }
          .button { display: inline-block; background: #3b82f6; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎉 Nova Licença Ativada!</h1>
          </div>
          <div class="content">
            <p>Olá <strong>${name}</strong>,</p>
            <p>Sua nova licença foi ativada com sucesso! Obrigado por escolher o Finanças Zen.</p>
            <div class="license-box">
              <p>Sua Chave de Licença:</p>
              <div class="license-key">${licenseKey}</div>
              <p style="margin-top: 15px; color: #6b7280;">Válida até: <strong>${expiryDate.toLocaleDateString('pt-BR')}</strong></p>
            </div>
            <p>Agora você tem acesso completo a todas as funcionalidades do sistema.</p>
            <a href="${process.env.NEXTAUTH_URL}/home" class="button">Acessar o Sistema</a>
            <p>Aproveite ao máximo sua experiência!</p>
            <p>Atenciosamente,<br>Equipe Finanças Zen</p>
          </div>
          <div class="footer">
            <p>© ${new Date().getFullYear()} Finanças Zen. Todos os direitos reservados.</p>
          </div>
        </div>
      </body>
    </html>
  `;
}
