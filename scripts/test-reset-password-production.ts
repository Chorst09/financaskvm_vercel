#!/usr/bin/env tsx

/**
 * Teste do sistema de reset de senha em produção
 */

import { config } from 'dotenv';

// Carregar variáveis de produção
config({ path: '.env.production' });

import { Resend } from 'resend';
import { generateResetPasswordEmail } from '../src/lib/email-templates';

async function testResetPasswordProduction() {
  console.log('🧪 Testando reset de senha em produção...\n');

  try {
    // 1. Verificar configurações de produção
    const apiKey = process.env.RESEND_API_KEY;
    const nextAuthUrl = process.env.NEXTAUTH_URL;
    
    console.log('🔧 Configurações de Produção:');
    console.log('🔑 RESEND_API_KEY:', apiKey ? `${apiKey.substring(0, 10)}...` : 'NÃO CONFIGURADA');
    console.log('🌐 NEXTAUTH_URL:', nextAuthUrl);
    console.log('📧 FROM EMAIL:', process.env.RESEND_FROM_EMAIL || 'Finanças Zen <onboarding@resend.dev>');

    if (!apiKey || apiKey.includes('exemplo') || apiKey.includes('123456')) {
      console.log('❌ API key de produção não está configurada corretamente!');
      return;
    }

    // 2. Testar inicialização do Resend
    console.log('\n📧 Inicializando Resend...');
    const resend = new Resend(apiKey);

    // 3. Gerar template de teste
    const resetUrl = `${nextAuthUrl}/auth/reset-password?token=test-token-123`;
    const emailHtml = generateResetPasswordEmail({
      userName: 'Gabriel Teste',
      resetUrl,
      expiryTime: '1 hora',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      timestamp: new Date()
    });

    console.log('✅ Template gerado com sucesso');
    console.log('🔗 URL de reset:', resetUrl);

    // 4. Testar envio de email
    console.log('\n📧 Enviando email de teste...');
    
    const result = await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL || 'Finanças Zen <onboarding@resend.dev>',
      to: 'gabrielchorst@gmail.com',
      subject: '🧪 Teste Reset de Senha - Produção - Finanças Zen',
      html: emailHtml,
      tags: [
        { name: 'category', value: 'password-reset-test' },
        { name: 'environment', value: 'production-test' }
      ]
    });

    console.log('✅ Email enviado com sucesso!');
    console.log('📧 ID do email:', result.data?.id);
    console.log('📊 Headers:', result.headers);

    // 5. Verificar quota
    if (result.headers) {
      const dailyQuota = result.headers['x-resend-daily-quota'];
      const monthlyQuota = result.headers['x-resend-monthly-quota'];
      
      if (dailyQuota || monthlyQuota) {
        console.log('\n📊 Quota do Resend:');
        if (dailyQuota) console.log('📅 Quota diária:', dailyQuota);
        if (monthlyQuota) console.log('📆 Quota mensal:', monthlyQuota);
      }
    }

  } catch (error) {
    console.error('❌ Erro ao testar reset de senha:', error);
    
    if (error instanceof Error) {
      console.error('📝 Mensagem:', error.message);
      console.error('🏷️ Tipo:', error.name);
      
      // Verificar erros específicos do Resend
      if (error.message.includes('API key')) {
        console.error('🔑 Problema com a API key - verifique se está correta');
      } else if (error.message.includes('quota')) {
        console.error('📊 Problema de quota - verifique os limites da conta');
      } else if (error.message.includes('domain')) {
        console.error('🌐 Problema de domínio - verifique se o domínio está verificado');
      }
    }
  }
}

// Executar o teste
if (require.main === module) {
  testResetPasswordProduction()
    .then(() => {
      console.log('\n🎉 Teste concluído!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n💥 Erro no teste:', error);
      process.exit(1);
    });
}

export default testResetPasswordProduction;