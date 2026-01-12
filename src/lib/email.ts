// Sistema de envio de emails usando Resend
import { Resend } from 'resend';

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
}

// Inicializar Resend apenas se a chave estiver configurada
const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

export async function sendEmail({ to, subject, html }: EmailOptions) {
  // Se não houver API key configurada, apenas loga
  if (!process.env.RESEND_API_KEY || !resend) {
    console.log('⚠️ RESEND_API_KEY não configurada. Email não enviado:', { to, subject });
    console.log('📧 Configure a variável RESEND_API_KEY no .env.local para enviar emails reais');
    return;
  }

  try {
    const result = await resend.emails.send({
      from: 'Finanças em Mãos <onboarding@resend.dev>', // Use seu domínio verificado em produção
      to,
      subject,
      html,
    });
    
    console.log('✅ Email enviado com sucesso:', { to, subject, id: result.data?.id });
    return result;
  } catch (error) {
    console.error('❌ Erro ao enviar email:', error);
    throw error;
  }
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
            <a href="${process.env.NEXTAUTH_URL || process.env.NEXT_PUBLIC_URL || 'https://financas-neon.vercel.app'}/home" class="button">Acessar o Sistema</a>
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
            <a href="${process.env.NEXTAUTH_URL || process.env.NEXT_PUBLIC_URL || 'https://financas-neon.vercel.app'}/profile" class="button">Renovar Licença</a>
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
            <a href="${process.env.NEXTAUTH_URL || process.env.NEXT_PUBLIC_URL || 'https://financas-neon.vercel.app'}/license-expired" class="button">Renovar Agora</a>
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
            <a href="${process.env.NEXTAUTH_URL || process.env.NEXT_PUBLIC_URL || 'https://financas-neon.vercel.app'}/home" class="button">Acessar o Sistema</a>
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

export function getAdminNewUserNotificationTemplate(userName: string, userEmail: string, userId: string) {
  // Usar a URL de produção ou fallback para localhost
  const baseUrl = process.env.NEXTAUTH_URL || process.env.NEXT_PUBLIC_URL || 'https://financas-neon.vercel.app';
  const approveUrl = `${baseUrl}/admin/users`;
  
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
          .user-box { background: white; border: 2px solid #8b5cf6; padding: 20px; border-radius: 8px; margin: 20px 0; }
          .info-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #e5e7eb; }
          .info-label { font-weight: bold; color: #6b7280; }
          .info-value { color: #111827; }
          .button { display: inline-block; background: #8b5cf6; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .button-approve { background: #10b981; }
          .button-reject { background: #ef4444; }
          .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🔔 Novo Usuário Cadastrado</h1>
          </div>
          <div class="content">
            <p><strong>Atenção Administrador!</strong></p>
            <p>Um novo usuário se cadastrou no sistema e está aguardando aprovação.</p>
            
            <div class="user-box">
              <h3 style="margin-top: 0; color: #8b5cf6;">Dados do Usuário</h3>
              <div class="info-row">
                <span class="info-label">Nome:</span>
                <span class="info-value">${userName}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Email:</span>
                <span class="info-value">${userEmail}</span>
              </div>
              <div class="info-row">
                <span class="info-label">ID:</span>
                <span class="info-value">${userId}</span>
              </div>
              <div class="info-row" style="border-bottom: none;">
                <span class="info-label">Data de Cadastro:</span>
                <span class="info-value">${new Date().toLocaleString('pt-BR')}</span>
              </div>
            </div>

            <p>Acesse o painel administrativo para aprovar ou reprovar este usuário:</p>
            
            <div style="text-align: center;">
              <a href="${approveUrl}" class="button">Acessar Painel de Usuários</a>
            </div>

            <p style="margin-top: 30px; padding: 15px; background: #fef3c7; border-left: 4px solid #f59e0b; border-radius: 4px;">
              <strong>⚠️ Importante:</strong> O usuário está com status "Pendente" e não poderá acessar o sistema até que você aprove o cadastro.
            </p>

            <p>Atenciosamente,<br>Sistema Finanças em Mãos</p>
          </div>
          <div class="footer">
            <p>© ${new Date().getFullYear()} Finanças em Mãos. Todos os direitos reservados.</p>
            <p style="font-size: 12px; color: #9ca3af;">Este é um email automático. Não responda.</p>
          </div>
        </div>
      </body>
    </html>
  `;
}
export function getAdminPaymentNotificationTemplate(
  userName: string, 
  userEmail: string, 
  planName: string, 
  paymentAmount: number, 
  paymentId: string,
  licenseKey: string,
  expiryDate: Date
) {
  // Usar a URL de produção ou fallback para localhost
  const baseUrl = process.env.NEXTAUTH_URL || process.env.NEXT_PUBLIC_URL || 'https://financas-neon.vercel.app';
  const licensesUrl = `${baseUrl}/admin/licenses`;
  
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
          .payment-box { background: white; border: 2px solid #10b981; padding: 20px; border-radius: 8px; margin: 20px 0; }
          .info-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #e5e7eb; }
          .info-label { font-weight: bold; color: #6b7280; }
          .info-value { color: #111827; }
          .amount { font-size: 24px; font-weight: bold; color: #10b981; }
          .button { display: inline-block; background: #10b981; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .success-badge { background: #d1fae5; color: #065f46; padding: 8px 16px; border-radius: 20px; font-weight: bold; display: inline-block; }
          .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>💰 Pagamento Aprovado!</h1>
            <div class="success-badge">✅ CONFIRMADO</div>
          </div>
          <div class="content">
            <p><strong>Excelente notícia!</strong></p>
            <p>Um pagamento foi aprovado pelo Mercado Pago e uma nova licença foi ativada automaticamente.</p>
            
            <div class="payment-box">
              <h3 style="margin-top: 0; color: #10b981;">💳 Detalhes do Pagamento</h3>
              <div class="info-row">
                <span class="info-label">Cliente:</span>
                <span class="info-value">${userName}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Email:</span>
                <span class="info-value">${userEmail}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Plano:</span>
                <span class="info-value">${planName}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Valor Pago:</span>
                <span class="info-value amount">R$ ${paymentAmount.toFixed(2).replace('.', ',')}</span>
              </div>
              <div class="info-row">
                <span class="info-label">ID do Pagamento:</span>
                <span class="info-value">${paymentId}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Chave da Licença:</span>
                <span class="info-value" style="font-family: monospace; background: #f3f4f6; padding: 4px 8px; border-radius: 4px;">${licenseKey}</span>
              </div>
              <div class="info-row" style="border-bottom: none;">
                <span class="info-label">Válida até:</span>
                <span class="info-value">${expiryDate.toLocaleDateString('pt-BR')}</span>
              </div>
            </div>

            <div style="background: #d1fae5; border: 1px solid #10b981; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <h4 style="margin-top: 0; color: #065f46;">🎉 Ações Automáticas Realizadas:</h4>
              <ul style="color: #065f46; margin: 0;">
                <li>✅ Licença criada e ativada automaticamente</li>
                <li>✅ Status do usuário atualizado para "Ativo"</li>
                <li>✅ Data de expiração definida</li>
                <li>✅ Pagamento registrado no sistema</li>
              </ul>
            </div>

            <p>Você pode visualizar todos os detalhes no painel administrativo:</p>
            
            <div style="text-align: center;">
              <a href="${licensesUrl}" class="button">Ver Licenças Ativas</a>
            </div>

            <p style="margin-top: 30px; font-size: 14px; color: #6b7280;">
              <strong>Data/Hora:</strong> ${new Date().toLocaleString('pt-BR')}<br>
              <strong>Gateway:</strong> Mercado Pago<br>
              <strong>Status:</strong> Processado automaticamente
            </p>

            <p>Atenciosamente,<br>Sistema Finanças em Mãos</p>
          </div>
          <div class="footer">
            <p>© ${new Date().getFullYear()} Finanças em Mãos. Todos os direitos reservados.</p>
            <p style="font-size: 12px; color: #9ca3af;">Este é um email automático. Não responda.</p>
          </div>
        </div>
      </body>
    </html>
  `;
}

// Função auxiliar para enviar notificação de pagamento ao admin
export async function sendAdminPaymentNotification(
  userName: string,
  userEmail: string,
  planName: string,
  paymentAmount: number,
  paymentId: string,
  licenseKey: string,
  expiryDate: Date
) {
  const adminEmail = 'chorstconsult@gmail.com';
  const subject = `💰 Pagamento Aprovado - ${userName} - R$ ${paymentAmount.toFixed(2).replace('.', ',')}`;
  
  const html = getAdminPaymentNotificationTemplate(
    userName,
    userEmail,
    planName,
    paymentAmount,
    paymentId,
    licenseKey,
    expiryDate
  );

  try {
    await sendEmail({
      to: adminEmail,
      subject,
      html
    });
    
    console.log('✅ Notificação de pagamento enviada para o admin:', adminEmail);
  } catch (error) {
    console.error('❌ Erro ao enviar notificação de pagamento para o admin:', error);
    throw error;
  }
}