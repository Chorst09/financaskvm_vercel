interface ResetPasswordEmailProps {
  userName?: string;
  resetUrl: string;
  expiryTime: string;
  userAgent?: string;
  location?: string;
  timestamp?: Date;
}

export function generateResetPasswordEmail({ 
  userName, 
  resetUrl, 
  expiryTime,
  userAgent,
  location,
  timestamp = new Date()
}: ResetPasswordEmailProps) {
  const formattedTime = timestamp.toLocaleString('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  const deviceInfo = userAgent ? getDeviceInfo(userAgent) : null;
  return `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Redefinir Senha - Finanças Zen</title>
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            line-height: 1.6;
            color: #334155;
            background-color: #f8fafc;
        }
        
        .container {
            max-width: 600px;
            margin: 0 auto;
            background: white;
            border-radius: 16px;
            overflow: hidden;
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
        }
        
        .header {
            background: linear-gradient(135deg, #3B82F6 0%, #8B5CF6 100%);
            padding: 40px 30px;
            text-align: center;
            color: white;
        }
        
        .logo {
            width: 60px;
            height: 60px;
            background: rgba(255, 255, 255, 0.2);
            border-radius: 50%;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            margin-bottom: 20px;
            font-size: 24px;
            font-weight: bold;
        }
        
        .header h1 {
            font-size: 28px;
            font-weight: 700;
            margin-bottom: 8px;
        }
        
        .header p {
            font-size: 16px;
            opacity: 0.9;
        }
        
        .content {
            padding: 40px 30px;
        }
        
        .greeting {
            font-size: 18px;
            font-weight: 600;
            color: #1e293b;
            margin-bottom: 20px;
        }
        
        .message {
            font-size: 16px;
            color: #475569;
            margin-bottom: 30px;
            line-height: 1.7;
        }
        
        .cta-container {
            text-align: center;
            margin: 40px 0;
        }
        
        .cta-button {
            display: inline-block;
            background: linear-gradient(135deg, #3B82F6 0%, #8B5CF6 100%);
            color: white;
            text-decoration: none;
            padding: 16px 32px;
            border-radius: 12px;
            font-weight: 600;
            font-size: 16px;
            transition: transform 0.2s ease;
            box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
        }
        
        .cta-button:hover {
            transform: translateY(-2px);
        }
        
        .security-info {
            background: #f1f5f9;
            border-left: 4px solid #3B82F6;
            padding: 20px;
            border-radius: 8px;
            margin: 30px 0;
        }
        
        .security-info h3 {
            color: #1e293b;
            font-size: 16px;
            font-weight: 600;
            margin-bottom: 10px;
            display: flex;
            align-items: center;
        }
        
        .security-info ul {
            list-style: none;
            padding: 0;
        }
        
        .security-info li {
            color: #64748b;
            font-size: 14px;
            margin-bottom: 8px;
            padding-left: 20px;
            position: relative;
        }
        
        .security-info li:before {
            content: "✓";
            position: absolute;
            left: 0;
            color: #10b981;
            font-weight: bold;
        }
        
        .alternative-link {
            background: #f8fafc;
            border: 1px solid #e2e8f0;
            border-radius: 8px;
            padding: 20px;
            margin: 30px 0;
            text-align: center;
        }
        
        .alternative-link p {
            font-size: 14px;
            color: #64748b;
            margin-bottom: 10px;
        }
        
        .alternative-link code {
            background: #e2e8f0;
            padding: 8px 12px;
            border-radius: 6px;
            font-size: 12px;
            word-break: break-all;
            display: block;
            margin-top: 10px;
        }
        
        .footer {
            background: #f8fafc;
            padding: 30px;
            text-align: center;
            border-top: 1px solid #e2e8f0;
        }
        
        .footer p {
            font-size: 14px;
            color: #64748b;
            margin-bottom: 10px;
        }
        
        .social-links {
            margin: 20px 0;
        }
        
        .social-links a {
            display: inline-block;
            margin: 0 10px;
            color: #64748b;
            text-decoration: none;
        }
        
        @media (max-width: 600px) {
            .container {
                margin: 0;
                border-radius: 0;
            }
            
            .header, .content, .footer {
                padding: 30px 20px;
            }
            
            .header h1 {
                font-size: 24px;
            }
            
            .cta-button {
                padding: 14px 28px;
                font-size: 15px;
            }
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <div class="logo">💰</div>
            <h1>Finanças Zen</h1>
            <p>Sua plataforma de gestão financeira inteligente</p>
        </div>
        
        <div class="content">
            <div class="greeting">
                Olá${userName ? `, ${userName}` : ''}! 👋
            </div>
            
            <div class="message">
                Recebemos uma solicitação para redefinir a senha da sua conta no <strong>Finanças Zen</strong>. 
                Se você fez esta solicitação, clique no botão abaixo para criar uma nova senha segura.
                ${deviceInfo || location || formattedTime ? `
                <br><br>
                <strong>📊 Detalhes da Solicitação:</strong><br>
                ${formattedTime ? `🕐 <strong>Quando:</strong> ${formattedTime}<br>` : ''}
                ${deviceInfo ? `💻 <strong>Dispositivo:</strong> ${deviceInfo}<br>` : ''}
                ${location ? `📍 <strong>Local:</strong> ${location}<br>` : ''}
                ` : ''}
            </div>
            
            <div class="cta-container">
                <a href="${resetUrl}" class="cta-button">
                    🔐 Redefinir Minha Senha
                </a>
            </div>
            
            <div class="security-info">
                <h3>🛡️ Informações de Segurança</h3>
                <ul>
                    <li>Este link é válido por apenas <strong>${expiryTime}</strong></li>
                    <li>O link só pode ser usado uma única vez</li>
                    <li>Seus dados financeiros permanecem protegidos</li>
                    <li>Se você não solicitou, ignore este email</li>
                </ul>
            </div>
            
            <div class="alternative-link">
                <p><strong>Problemas com o botão?</strong></p>
                <p>Copie e cole este link no seu navegador:</p>
                <code>${resetUrl}</code>
            </div>
            
            <div class="message">
                <strong>Não solicitou esta redefinição?</strong><br>
                Sua conta está segura. Você pode ignorar este email com tranquilidade. 
                Nenhuma alteração será feita na sua conta.
            </div>
        </div>
        
        <div class="footer">
            <p><strong>Finanças Zen</strong> - Transformando sua relação com o dinheiro</p>
            <p>Este é um email automático, não responda a esta mensagem.</p>
            
            <div class="social-links">
                <a href="#">📧 Suporte</a>
                <a href="#">🌐 Site</a>
                <a href="#">📱 App</a>
            </div>
            
            <p style="font-size: 12px; color: #94a3b8; margin-top: 20px;">
                © ${new Date().getFullYear()} Finanças Zen. Todos os direitos reservados.
            </p>
        </div>
    </div>
</body>
</html>
  `;
}

export function generateWelcomeEmail(userName: string, loginUrl: string) {
  return `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Bem-vindo ao Finanças Zen!</title>
    <style>
        /* Mesmo estilo base do template anterior */
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        /* ... outros estilos ... */
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <div class="logo">🎉</div>
            <h1>Bem-vindo ao Finanças Zen!</h1>
            <p>Sua jornada financeira começa agora</p>
        </div>
        
        <div class="content">
            <div class="greeting">
                Olá, ${userName}! 🚀
            </div>
            
            <div class="message">
                Parabéns! Sua conta no <strong>Finanças Zen</strong> foi criada com sucesso. 
                Agora você tem acesso a todas as ferramentas para transformar sua vida financeira.
            </div>
            
            <div class="cta-container">
                <a href="${loginUrl}" class="cta-button">
                    ✨ Começar Agora
                </a>
            </div>
            
            <!-- Resto do template... -->
        </div>
    </div>
</body>
</html>
  `;
}

// Função auxiliar para extrair informações do dispositivo
function getDeviceInfo(userAgent: string): string {
  const ua = userAgent.toLowerCase();
  
  // Detectar sistema operacional
  let os = 'Desconhecido';
  if (ua.includes('windows')) os = 'Windows';
  else if (ua.includes('mac')) os = 'macOS';
  else if (ua.includes('linux')) os = 'Linux';
  else if (ua.includes('android')) os = 'Android';
  else if (ua.includes('iphone') || ua.includes('ipad')) os = 'iOS';
  
  // Detectar navegador
  let browser = 'Desconhecido';
  if (ua.includes('chrome') && !ua.includes('edg')) browser = 'Chrome';
  else if (ua.includes('firefox')) browser = 'Firefox';
  else if (ua.includes('safari') && !ua.includes('chrome')) browser = 'Safari';
  else if (ua.includes('edg')) browser = 'Edge';
  else if (ua.includes('opera')) browser = 'Opera';
  
  return `${browser} no ${os}`;
}

// Template para email de boas-vindas com IA
export function generateWelcomeEmailWithAI(userName: string, loginUrl: string, userPreferences?: any) {
  const personalizedTips = generatePersonalizedTips(userPreferences);
  
  return `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>🎉 Bem-vindo ao Finanças Zen!</title>
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            line-height: 1.6;
            color: #334155;
            background-color: #f8fafc;
        }
        
        .container {
            max-width: 600px;
            margin: 0 auto;
            background: white;
            border-radius: 16px;
            overflow: hidden;
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
        }
        
        .header {
            background: linear-gradient(135deg, #10b981 0%, #3b82f6 100%);
            padding: 40px 30px;
            text-align: center;
            color: white;
        }
        
        .logo {
            width: 60px;
            height: 60px;
            background: rgba(255, 255, 255, 0.2);
            border-radius: 50%;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            margin-bottom: 20px;
            font-size: 24px;
            font-weight: bold;
        }
        
        .header h1 {
            font-size: 28px;
            font-weight: 700;
            margin-bottom: 8px;
        }
        
        .content {
            padding: 40px 30px;
        }
        
        .greeting {
            font-size: 18px;
            font-weight: 600;
            color: #1e293b;
            margin-bottom: 20px;
        }
        
        .cta-button {
            display: inline-block;
            background: linear-gradient(135deg, #10b981 0%, #3b82f6 100%);
            color: white;
            text-decoration: none;
            padding: 16px 32px;
            border-radius: 12px;
            font-weight: 600;
            font-size: 16px;
            margin: 20px 0;
        }
        
        .tips-section {
            background: #f0fdf4;
            border-left: 4px solid #10b981;
            padding: 20px;
            border-radius: 8px;
            margin: 30px 0;
        }
        
        .tip-item {
            margin-bottom: 12px;
            padding-left: 20px;
            position: relative;
        }
        
        .tip-item:before {
            content: "💡";
            position: absolute;
            left: 0;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <div class="logo">🎉</div>
            <h1>Bem-vindo ao Finanças Zen!</h1>
            <p>Sua jornada financeira inteligente começa agora</p>
        </div>
        
        <div class="content">
            <div class="greeting">
                Olá, ${userName}! 🚀
            </div>
            
            <p>Parabéns! Sua conta foi criada com sucesso. Agora você tem acesso a todas as ferramentas para transformar sua vida financeira.</p>
            
            <div style="text-align: center;">
                <a href="${loginUrl}" class="cta-button">
                    ✨ Começar Agora
                </a>
            </div>
            
            ${personalizedTips ? `
            <div class="tips-section">
                <h3>🎯 Dicas Personalizadas para Você</h3>
                ${personalizedTips}
            </div>
            ` : ''}
        </div>
    </div>
</body>
</html>
  `;
}

// Gerar dicas personalizadas baseadas no perfil do usuário
function generatePersonalizedTips(preferences?: any): string {
  if (!preferences) {
    return `
      <div class="tip-item">Comece cadastrando suas contas bancárias e cartões</div>
      <div class="tip-item">Configure suas categorias de gastos preferidas</div>
      <div class="tip-item">Defina suas metas financeiras para 2026</div>
    `;
  }
  
  // Aqui você pode implementar lógica de IA baseada nas preferências
  return `
    <div class="tip-item">Baseado no seu perfil, recomendamos começar com o controle de gastos</div>
    <div class="tip-item">Configure alertas para suas categorias mais importantes</div>
    <div class="tip-item">Use nossa IA para análise automática de padrões</div>
  `;
}

// Template para notificações inteligentes
export function generateSmartNotificationEmail(
  userName: string,
  notificationType: 'budget_alert' | 'goal_progress' | 'unusual_spending' | 'monthly_summary',
  data: any
) {
  const templates = {
    budget_alert: {
      emoji: '⚠️',
      title: 'Alerta de Orçamento',
      color: '#f59e0b',
      message: `Você já gastou ${data.percentage}% do seu orçamento de ${data.category} este mês.`
    },
    goal_progress: {
      emoji: '🎯',
      title: 'Progresso da Meta',
      color: '#10b981',
      message: `Parabéns! Você está ${data.percentage}% mais próximo da sua meta "${data.goalName}".`
    },
    unusual_spending: {
      emoji: '🔍',
      title: 'Gasto Incomum Detectado',
      color: '#ef4444',
      message: `Detectamos um gasto de R$ ${data.amount} em ${data.category}, que é ${data.percentageAboveAverage}% acima da sua média.`
    },
    monthly_summary: {
      emoji: '📊',
      title: 'Resumo Mensal',
      color: '#3b82f6',
      message: `Seu resumo financeiro de ${data.month} está pronto! Você economizou R$ ${data.savings} este mês.`
    }
  };
  
  const template = templates[notificationType];
  
  return `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${template.emoji} ${template.title} - Finanças Zen</title>
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        
        body {
            font-family: 'Inter', sans-serif;
            line-height: 1.6;
            color: #334155;
            background-color: #f8fafc;
            margin: 0;
            padding: 20px;
        }
        
        .container {
            max-width: 600px;
            margin: 0 auto;
            background: white;
            border-radius: 16px;
            overflow: hidden;
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
        }
        
        .header {
            background: ${template.color};
            padding: 30px;
            text-align: center;
            color: white;
        }
        
        .content {
            padding: 30px;
        }
        
        .cta-button {
            display: inline-block;
            background: ${template.color};
            color: white;
            text-decoration: none;
            padding: 12px 24px;
            border-radius: 8px;
            font-weight: 600;
            margin: 20px 0;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>${template.emoji} ${template.title}</h1>
        </div>
        
        <div class="content">
            <p>Olá, ${userName}!</p>
            <p>${template.message}</p>
            
            <div style="text-align: center;">
                <a href="${process.env.NEXTAUTH_URL}/dashboard" class="cta-button">
                    Ver Detalhes
                </a>
            </div>
        </div>
    </div>
</body>
</html>
  `;
}