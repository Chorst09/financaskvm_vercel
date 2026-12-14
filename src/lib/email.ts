// Sistema de envio de emails usando Resend
import { Resend } from 'resend';

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
}

export async function sendEmail({ to, subject, html }: EmailOptions) {
  // Verificar se a API key está configurada
  const apiKey = process.env.RESEND_API_KEY;
  
  if (!apiKey || apiKey.includes('exemplo') || apiKey.includes('123456')) {
    console.log('⚠️ RESEND_API_KEY não configurada. Email não enviado:', { to, subject });
    console.log('📧 Configure a variável RESEND_API_KEY no .env.local para enviar emails reais');
    return;
  }

  try {
    // Inicializar Resend dinamicamente
    const resend = new Resend(apiKey);
    
    const result = await resend.emails.send({
      from: 'Finanças Zen <onboarding@resend.dev>', // Use seu domínio verificado em produção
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

interface WelcomeEmailOptions {
  signupMode?: 'trial' | 'paid';
  planName?: string | null;
}

interface ApprovalEmailOptions {
  approvalMode?: 'trial' | 'paid';
  planName?: string | null;
}

interface AdminSignupEmailOptions {
  signupMode?: 'trial' | 'paid' | 'paid-with-trial';
  planName?: string | null;
  trialDays?: number;
}

export function getWelcomeEmailTemplate(name: string, options: WelcomeEmailOptions = {}) {
  const signupMode = options.signupMode || 'trial';
  const isPaidSignup = signupMode === 'paid';
  const planLabel = options.planName || 'plano selecionado';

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
            ${
              isPaidSignup
                ? `<p>Identificamos a contratação de um <strong>plano pago (${planLabel})</strong>. Após a aprovação do cadastro e confirmação do pagamento, o acesso é liberado automaticamente.</p>`
                : `<p>Após a aprovação, seu <strong>trial de 7 dias</strong> será iniciado automaticamente.</p>`
            }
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

export function getApprovalEmailTemplate(name: string, options: ApprovalEmailOptions = {}) {
  const approvalMode = options.approvalMode || 'trial';
  const planLabel = options.planName || 'plano contratado';
  const isPaidSignup = approvalMode === 'paid';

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
            ${
              isPaidSignup
                ? `<p>Seu cadastro foi validado para o <strong>${planLabel}</strong>. Se o pagamento já foi aprovado, o acesso será liberado automaticamente em instantes.</p>
                   <p>Caso ainda não tenha pago, finalize o pagamento para ativar sua licença.</p>`
                : `<p>Agora você pode acessar o sistema e começar a gerenciar suas finanças.</p>
                   <p>Seu <strong>trial de 7 dias</strong> está disponível para explorar todas as funcionalidades.</p>`
            }
            <a href="${process.env.NEXTAUTH_URL || process.env.NEXT_PUBLIC_URL || 'https://financaszen.chorstconsult.com.br'}/home" class="button">Acessar o Sistema</a>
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
            <a href="${process.env.NEXTAUTH_URL || process.env.NEXT_PUBLIC_URL || 'https://financaszen.chorstconsult.com.br'}/profile" class="button">Renovar Licença</a>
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
            <a href="${process.env.NEXTAUTH_URL || process.env.NEXT_PUBLIC_URL || 'https://financaszen.chorstconsult.com.br'}/license-expired" class="button">Renovar Agora</a>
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
            <a href="${process.env.NEXTAUTH_URL || process.env.NEXT_PUBLIC_URL || 'https://financaszen.chorstconsult.com.br'}/home" class="button">Acessar o Sistema</a>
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

export function getAdminNewUserNotificationTemplate(
  userName: string,
  userEmail: string,
  userId: string,
  options: AdminSignupEmailOptions = {}
) {
  const signupMode = options.signupMode || 'trial';
  const planLabel = options.planName || 'Trial 7 dias';
  const trialDays = options.trialDays || 7;
  const activeTrial = signupMode === 'paid-with-trial' || Boolean(options.trialDays);
  const modalityLabel = signupMode === 'paid-with-trial' ? `Plano Pago (${planLabel}) com ${trialDays} dias gratuitos` : signupMode === 'paid' ? `Plano Pago (${planLabel})` : `Trial (${trialDays} dias)`;

  // Usar a URL de produção ou fallback para localhost
  const baseUrl = process.env.NEXTAUTH_URL || process.env.NEXT_PUBLIC_URL || 'https://financaszen.chorstconsult.com.br';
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
            <p>${activeTrial ? `Um novo usuário iniciou seu período gratuito de ${trialDays} dias.` : 'Um novo usuário se cadastrou no sistema e está aguardando aprovação.'}</p>
            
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
              <div class="info-row">
                <span class="info-label">Modalidade:</span>
                <span class="info-value">${modalityLabel}</span>
              </div>
              <div class="info-row" style="border-bottom: none;">
                <span class="info-label">Data de Cadastro:</span>
                <span class="info-value">${new Date().toLocaleString('pt-BR')}</span>
              </div>
            </div>

            <p>${activeTrial ? 'Acesse o painel administrativo para acompanhar este usuário:' : 'Acesse o painel administrativo para aprovar ou reprovar este usuário:'}</p>
            
            <div style="text-align: center;">
              <a href="${approveUrl}" class="button">Acessar Painel de Usuários</a>
            </div>

            <p style="margin-top: 30px; padding: 15px; background: #fef3c7; border-left: 4px solid #f59e0b; border-radius: 4px;">
              <strong>⚠️ Importante:</strong> ${activeTrial ? `O usuário já tem acesso ao período gratuito de ${trialDays} dias. A continuidade após o trial depende da confirmação do pagamento.` : 'O usuário está com status "Pendente" e não poderá acessar o sistema até aprovação. Para plano pago, o acesso final depende também da confirmação do pagamento.'}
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
  const baseUrl = process.env.NEXTAUTH_URL || process.env.NEXT_PUBLIC_URL || 'https://financaszen.chorstconsult.com.br';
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
  const baseUrl = process.env.NEXTAUTH_URL || process.env.NEXT_PUBLIC_URL || 'https://financaszen.chorstconsult.com.br';
  const acceptUrl = `${baseUrl}/shared-access/accept/${inviteToken}`;
  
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
  const baseUrl = process.env.NEXTAUTH_URL || process.env.NEXT_PUBLIC_URL || 'https://financaszen.chorstconsult.com.br';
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
  const roleLabels = {
    viewer: 'Visualizador',
    editor: 'Editor',
    admin: 'Administrador'
  };
  
  const subject = `${inviterName} convidou você para acessar suas finanças no Finanças Zen`;
  const html = getSharedAccessInviteTemplate(inviterName, inviterEmail, role, inviteToken);

  await sendEmail({ to: toEmail, subject, html });
  console.log(`✅ Email de convite enviado para ${toEmail} (${roleLabels[role]})`);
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
