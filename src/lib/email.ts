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
      from: 'Finanças Zen <noreply@financaszen.com.br>',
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
            <p>Você terá <strong>30 dias de trial gratuito</strong> para explorar todas as funcionalidades do sistema.</p>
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

export function getApprovalEmailTemplate(name: string, planId?: string | null, planName?: string, planPrice?: number) {
  const baseUrl = process.env.NEXTAUTH_URL || process.env.NEXT_PUBLIC_URL || 'https://financaszen.com.br';
  const hasPayment = planId && planId !== 'trial';
  const checkoutUrl = hasPayment ? `${baseUrl}/checkout?planId=${planId}` : null;
  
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
          .button-payment { background: #8b5cf6; }
          .payment-box { background: #faf5ff; border: 2px solid #8b5cf6; padding: 20px; border-radius: 8px; margin: 20px 0; }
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
            
            ${hasPayment ? `
              <div class="payment-box">
                <h3 style="color: #7c3aed; margin-top: 0;">💳 Finalize seu Pagamento</h3>
                <p>Você escolheu o plano <strong>${planName}</strong> no valor de <strong>R$ ${planPrice?.toFixed(2).replace('.', ',')}</strong>.</p>
                <p>Para ativar seu acesso completo, clique no botão abaixo para efetuar o pagamento:</p>
                <div style="text-align: center;">
                  <a href="${checkoutUrl}" class="button button-payment">Efetuar Pagamento</a>
                </div>
                <p style="font-size: 14px; color: #6b7280; margin-top: 15px;">
                  Após a confirmação do pagamento, seu acesso será liberado automaticamente.
                </p>
              </div>
            ` : `
              <p>Agora você pode acessar o sistema e começar a gerenciar suas finanças.</p>
              <p>Você tem <strong>30 dias de trial gratuito</strong> para explorar todas as funcionalidades.</p>
            `}
            
            <a href="${baseUrl}/auth/signin" class="button">Acessar o Sistema</a>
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

            <p>Atenciosamente,<br>Sistema Finanças Zen</p>
          </div>
          <div class="footer">
            <p>© ${new Date().getFullYear()} Finanças Zen. Todos os direitos reservados.</p>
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

            <p>Atenciosamente,<br>Sistema Finanças Zen</p>
          </div>
          <div class="footer">
            <p>© ${new Date().getFullYear()} Finanças Zen. Todos os direitos reservados.</p>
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


// Templates para Compartilhamento de Acesso

export function getSharedAccessInviteTemplate(
  inviterName: string,
  inviterEmail: string,
  role: 'viewer' | 'editor' | 'admin',
  inviteToken: string
) {
  // Forçar uso da URL correta do Vercel
  const baseUrl = 'https://financas-neon.vercel.app';
  const acceptUrl = `${baseUrl}/shared-access/accept/${inviteToken}`;
  
  console.log('🔗 URL do convite:', acceptUrl);
  
  const roleLabels = {
    viewer: 'Visualizador',
    editor: 'Editor',
    admin: 'Administrador'
  };
  
  const roleDescriptions = {
    viewer: 'Você poderá visualizar todas as transações, previsões e relatórios.',
    editor: 'Você poderá visualizar e editar transações e previsões.',
    admin: 'Você terá controle total, incluindo gerenciar compartilhamentos.'
  };
  
  const roleColors = {
    viewer: '#3b82f6',
    editor: '#10b981',
    admin: '#8b5cf6'
  };

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, ${roleColors[role]} 0%, ${roleColors[role]}dd 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
          .invite-box { background: white; border: 2px solid ${roleColors[role]}; padding: 20px; border-radius: 8px; margin: 20px 0; }
          .role-badge { background: ${roleColors[role]}; color: white; padding: 8px 16px; border-radius: 20px; font-weight: bold; display: inline-block; margin: 10px 0; }
          .button { display: inline-block; background: ${roleColors[role]}; color: white; padding: 15px 40px; text-decoration: none; border-radius: 8px; margin: 20px 0; font-weight: bold; font-size: 16px; }
          .permissions { background: #f3f4f6; padding: 15px; border-radius: 8px; margin: 15px 0; }
          .permission-item { padding: 8px 0; border-bottom: 1px solid #e5e7eb; }
          .permission-item:last-child { border-bottom: none; }
          .check { color: #10b981; font-weight: bold; }
          .cross { color: #ef4444; font-weight: bold; }
          .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 14px; }
          .expiry-notice { background: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; margin: 20px 0; border-radius: 4px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🤝 Convite para Acessar Finanças</h1>
          </div>
          <div class="content">
            <p>Olá!</p>
            <p><strong>${inviterName}</strong> (${inviterEmail}) convidou você para acessar e gerenciar as finanças dele(a) no <strong>Finanças Zen</strong>.</p>
            
            <div class="invite-box">
              <h3 style="margin-top: 0; color: ${roleColors[role]};">📋 Detalhes do Convite</h3>
              <p><strong>Nível de Acesso:</strong></p>
              <div class="role-badge">${roleLabels[role]}</div>
              <p style="margin-top: 15px;">${roleDescriptions[role]}</p>
              
              <div class="permissions">
                <h4 style="margin-top: 0;">Permissões Incluídas:</h4>
                ${role === 'viewer' ? `
                  <div class="permission-item"><span class="check">✓</span> Visualizar transações</div>
                  <div class="permission-item"><span class="check">✓</span> Visualizar previsões</div>
                  <div class="permission-item"><span class="check">✓</span> Visualizar relatórios</div>
                  <div class="permission-item"><span class="cross">✗</span> Criar ou editar dados</div>
                ` : role === 'editor' ? `
                  <div class="permission-item"><span class="check">✓</span> Visualizar tudo</div>
                  <div class="permission-item"><span class="check">✓</span> Criar transações</div>
                  <div class="permission-item"><span class="check">✓</span> Editar transações</div>
                  <div class="permission-item"><span class="check">✓</span> Criar e editar previsões</div>
                  <div class="permission-item"><span class="cross">✗</span> Excluir dados</div>
                ` : `
                  <div class="permission-item"><span class="check">✓</span> Controle total</div>
                  <div class="permission-item"><span class="check">✓</span> Criar, editar e excluir</div>
                  <div class="permission-item"><span class="check">✓</span> Gerenciar contas e cartões</div>
                  <div class="permission-item"><span class="check">✓</span> Gerenciar compartilhamentos</div>
                `}
              </div>
            </div>

            <div style="text-align: center;">
              <a href="${acceptUrl}" class="button">Aceitar Convite</a>
            </div>

            <div class="expiry-notice">
              <strong>⏰ Atenção:</strong> Este convite expira em <strong>7 dias</strong>. Aceite o quanto antes para não perder o acesso.
            </div>

            <p style="margin-top: 30px; font-size: 14px; color: #6b7280;">
              <strong>Como funciona?</strong><br>
              1. Clique no botão "Aceitar Convite" acima<br>
              2. Se você já tem uma conta, faça login<br>
              3. Se não tem conta, crie uma rapidamente<br>
              4. Pronto! Você terá acesso às finanças de ${inviterName}
            </p>

            <p>Se você não esperava este convite ou não conhece ${inviterName}, pode ignorar este email com segurança.</p>

            <p>Atenciosamente,<br>Equipe Finanças Zen</p>
          </div>
          <div class="footer">
            <p>© ${new Date().getFullYear()} Finanças Zen. Todos os direitos reservados.</p>
            <p style="font-size: 12px; color: #9ca3af;">Este é um email automático. Não responda.</p>
          </div>
        </div>
      </body>
    </html>
  `;
}

export function getSharedAccessAcceptedTemplate(
  ownerName: string,
  granteeName: string,
  granteeEmail: string,
  role: 'viewer' | 'editor' | 'admin'
) {
  const baseUrl = process.env.NEXTAUTH_URL || process.env.NEXT_PUBLIC_URL || 'https://financas-neon.vercel.app';
  const manageUrl = `${baseUrl}/settings/shared-access`;
  
  const roleLabels = {
    viewer: 'Visualizador',
    editor: 'Editor',
    admin: 'Administrador'
  };

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
          .success-box { background: #d1fae5; border: 2px solid #10b981; padding: 20px; border-radius: 8px; margin: 20px 0; text-align: center; }
          .button { display: inline-block; background: #3b82f6; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>✅ Convite Aceito!</h1>
          </div>
          <div class="content">
            <p>Olá <strong>${ownerName}</strong>,</p>
            
            <div class="success-box">
              <h2 style="color: #065f46; margin-top: 0;">🎉 Ótimas notícias!</h2>
              <p style="font-size: 18px; color: #065f46; margin: 15px 0;">
                <strong>${granteeName}</strong> aceitou seu convite!
              </p>
            </div>

            <p><strong>${granteeName}</strong> (${granteeEmail}) agora tem acesso <strong>${roleLabels[role]}</strong> às suas finanças no Finanças Zen.</p>

            <p>Você pode gerenciar este acesso a qualquer momento:</p>
            <ul>
              <li>Alterar o nível de permissão</li>
              <li>Revogar o acesso</li>
              <li>Ver histórico de atividades</li>
            </ul>

            <div style="text-align: center;">
              <a href="${manageUrl}" class="button">Gerenciar Acessos</a>
            </div>

            <p style="margin-top: 30px; padding: 15px; background: #dbeafe; border-left: 4px solid #3b82f6; border-radius: 4px;">
              <strong>💡 Dica:</strong> Você receberá notificações sempre que ${granteeName} realizar ações importantes nas suas finanças.
            </p>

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

export function getSharedAccessRevokedTemplate(
  granteeName: string,
  ownerName: string
) {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
          .notice-box { background: #fee2e2; border: 2px solid #ef4444; padding: 20px; border-radius: 8px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🔒 Acesso Revogado</h1>
          </div>
          <div class="content">
            <p>Olá <strong>${granteeName}</strong>,</p>
            
            <div class="notice-box">
              <h3 style="color: #991b1b; margin-top: 0;">Seu acesso foi revogado</h3>
              <p style="color: #991b1b;">
                <strong>${ownerName}</strong> revogou seu acesso às finanças dele(a) no Finanças Zen.
              </p>
            </div>

            <p>A partir de agora, você não poderá mais:</p>
            <ul>
              <li>Visualizar as transações de ${ownerName}</li>
              <li>Acessar os relatórios financeiros</li>
              <li>Editar ou criar dados</li>
            </ul>

            <p>Se você acredita que isso foi um erro, entre em contato diretamente com ${ownerName}.</p>

            <p style="margin-top: 30px; padding: 15px; background: #f3f4f6; border-left: 4px solid #6b7280; border-radius: 4px;">
              <strong>ℹ️ Nota:</strong> Suas próprias finanças (se você tiver uma conta) não foram afetadas. Apenas o acesso compartilhado foi removido.
            </p>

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

// Funções auxiliares para enviar emails de compartilhamento

export async function sendSharedAccessInvite(
  toEmail: string,
  inviterName: string,
  inviterEmail: string,
  role: 'viewer' | 'editor' | 'admin',
  inviteToken: string
) {
  try {
    console.log('📧 sendSharedAccessInvite - Iniciando...');
    console.log('   Para:', toEmail);
    console.log('   De:', inviterName, '(', inviterEmail, ')');
    console.log('   Role:', role);
    console.log('   Token:', inviteToken);
    
    const roleLabels = {
      viewer: 'Visualizador',
      editor: 'Editor',
      admin: 'Administrador'
    };
    
    const subject = `${inviterName} convidou você para acessar suas finanças no Finanças Zen`;
    console.log('   Subject:', subject);
    
    console.log('📝 Gerando template HTML...');
    const html = getSharedAccessInviteTemplate(inviterName, inviterEmail, role, inviteToken);
    console.log('   Template gerado com sucesso, tamanho:', html.length, 'caracteres');

    console.log('📤 Enviando email via sendEmail (mesmo método que funciona no registro)...');
    
    // Usar exatamente o mesmo padrão que funciona no registro de usuário
    const result = await sendEmail({ 
      to: toEmail, 
      subject, 
      html 
    });
    
    console.log('✅ Email de convite enviado para', toEmail, '(', roleLabels[role], ')');
    console.log('   Resultado:', result);
    
    return result;
  } catch (error: any) {
    console.error('❌ Erro em sendSharedAccessInvite:', error);
    console.error('   Message:', error.message);
    console.error('   Stack:', error.stack);
    throw error; // Re-throw para que o caller possa tratar
  }
}

export async function sendSharedAccessAccepted(
  toEmail: string,
  ownerName: string,
  granteeName: string,
  granteeEmail: string,
  role: 'viewer' | 'editor' | 'admin'
) {
  const subject = `${granteeName} aceitou seu convite no Finanças Zen`;
  const html = getSharedAccessAcceptedTemplate(ownerName, granteeName, granteeEmail, role);

  await sendEmail({ to: toEmail, subject, html });
  console.log(`✅ Email de aceitação enviado para ${toEmail}`);
}

export async function sendSharedAccessRevoked(
  toEmail: string,
  granteeName: string,
  ownerName: string
) {
  const subject = `Seu acesso às finanças de ${ownerName} foi revogado`;
  const html = getSharedAccessRevokedTemplate(granteeName, ownerName);

  await sendEmail({ to: toEmail, subject, html });
  console.log(`✅ Email de revogação enviado para ${toEmail}`);
}

// Template de email para trial expirando
export function getTrialExpiringEmailTemplate(name: string, daysRemaining: number) {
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
          .highlight { background: #fef3c7; padding: 2px 6px; border-radius: 3px; font-weight: bold; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>⏰ Seu Período de Teste Está Terminando</h1>
          </div>
          <div class="content">
            <p>Olá <strong>${name}</strong>,</p>
            <div class="alert">
              <strong>Atenção!</strong> Seu período de teste gratuito expira em <span class="highlight">${daysRemaining} ${daysRemaining === 1 ? 'dia' : 'dias'}</span>.
            </div>
            <p>Esperamos que você esteja aproveitando o Finanças Zen! 🎉</p>
            <p>Para continuar usando todas as funcionalidades sem interrupções, escolha um de nossos planos:</p>
            <ul>
              <li>✅ Gestão completa de finanças pessoais</li>
              <li>✅ Relatórios e análises detalhadas</li>
              <li>✅ Previsões financeiras inteligentes</li>
              <li>✅ Backup automático no Google Drive</li>
              <li>✅ Suporte prioritário</li>
            </ul>
            <p><strong>Não perca o acesso!</strong> Escolha seu plano agora e continue organizando suas finanças com tranquilidade.</p>
            <a href="${process.env.NEXTAUTH_URL || process.env.NEXT_PUBLIC_URL || 'https://financaszen.com.br'}/plans" class="button">Ver Planos e Preços</a>
            <p>Se tiver alguma dúvida ou precisar de ajuda, estamos aqui para você.</p>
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

// Template de email para trial expirado
export function getTrialExpiredEmailTemplate(name: string) {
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
          .benefits { background: #f0fdf4; border: 1px solid #86efac; padding: 20px; border-radius: 8px; margin: 20px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>❌ Seu Período de Teste Expirou</h1>
          </div>
          <div class="content">
            <p>Olá <strong>${name}</strong>,</p>
            <div class="alert">
              <strong>Seu período de teste gratuito expirou.</strong> Para continuar usando o Finanças Zen, você precisa adquirir uma licença.
            </div>
            <p>Obrigado por experimentar o Finanças Zen! Esperamos que você tenha gostado da experiência. 😊</p>
            
            <div class="benefits">
              <h3 style="margin-top: 0; color: #16a34a;">🎯 Por que continuar com o Finanças Zen?</h3>
              <ul style="margin: 10px 0;">
                <li>✅ Controle total das suas finanças</li>
                <li>✅ Relatórios detalhados e insights</li>
                <li>✅ Previsões financeiras inteligentes</li>
                <li>✅ Backup automático e seguro</li>
                <li>✅ Suporte dedicado</li>
              </ul>
            </div>

            <p><strong>Escolha o plano ideal para você:</strong></p>
            <ul>
              <li>📅 <strong>30 Dias</strong> - R$ 29,90</li>
              <li>📅 <strong>12 Meses</strong> - R$ 299,90 (2 meses grátis!)</li>
              <li>📅 <strong>24 Meses</strong> - R$ 499,90 (6 meses grátis!)</li>
              <li>📅 <strong>36 Meses</strong> - R$ 699,90 (12 meses grátis!)</li>
            </ul>

            <a href="${process.env.NEXTAUTH_URL || process.env.NEXT_PUBLIC_URL || 'https://financaszen.com.br'}/plans" class="button">Escolher Meu Plano</a>
            
            <p>Tem alguma dúvida? Entre em contato conosco, estamos aqui para ajudar!</p>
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
