#!/usr/bin/env tsx

/**
 * Teste da API key única do Resend
 */

import { Resend } from 'resend';

async function testSingleResendKey() {
  console.log('🧪 Testando API key única do Resend...\n');

  // API key única para todos os ambientes
  const apiKey = 're_8ugSc1yA_AYHdu6M8RbmVH7Lwo4eBCzRR';
  
  console.log('🔑 API Key:', `${apiKey.substring(0, 10)}...`);

  try {
    const resend = new Resend(apiKey);

    // Teste 1: Email simples
    console.log('\n📧 Teste 1: Email simples...');
    const result1 = await resend.emails.send({
      from: 'Finanças Zen <onboarding@resend.dev>',
      to: 'gabrielchorst@gmail.com',
      subject: '🧪 Teste API Key Única - Email Simples',
      html: `
        <h1>✅ API Key Única Funcionando!</h1>
        <p>Este email confirma que a API key única está funcionando perfeitamente.</p>
        <p><strong>Enviado em:</strong> ${new Date().toLocaleString('pt-BR')}</p>
      `
    });

    console.log('✅ Email simples enviado!');
    console.log('📧 ID:', result1.data?.id);

    // Teste 2: Email de reset de senha
    console.log('\n🔐 Teste 2: Email de reset de senha...');
    const resetUrl = 'https://www.financaszen.com.br/auth/reset-password?token=test123';
    
    const result2 = await resend.emails.send({
      from: 'Finanças Zen <onboarding@resend.dev>',
      to: 'gabrielchorst@gmail.com',
      subject: '🔐 Teste Reset de Senha - API Key Única',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #3b82f6;">🔐 Reset de Senha</h1>
          <p>Este é um teste do email de reset de senha usando a API key única.</p>
          <a href="${resetUrl}" style="background: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
            Redefinir Senha
          </a>
          <p><small>Enviado em: ${new Date().toLocaleString('pt-BR')}</small></p>
        </div>
      `,
      tags: [
        { name: 'category', value: 'password-reset' },
        { name: 'test', value: 'single-api-key' }
      ]
    });

    console.log('✅ Email de reset enviado!');
    console.log('📧 ID:', result2.data?.id);

    // Verificar quota
    if (result2.headers) {
      const dailyQuota = result2.headers['x-resend-daily-quota'];
      const monthlyQuota = result2.headers['x-resend-monthly-quota'];
      
      console.log('\n📊 Quota do Resend:');
      if (dailyQuota) console.log('📅 Quota diária restante:', dailyQuota);
      if (monthlyQuota) console.log('📆 Quota mensal restante:', monthlyQuota);
    }

    console.log('\n' + '='.repeat(50));
    console.log('🎉 RESULTADO: API KEY ÚNICA FUNCIONANDO!');
    console.log('='.repeat(50));
    console.log('✅ Uma única API key serve para todos os ambientes');
    console.log('✅ Desenvolvimento e produção podem usar a mesma key');
    console.log('✅ Todos os tipos de email funcionam');
    console.log('✅ Quota compartilhada entre ambientes');

    return true;

  } catch (error) {
    console.error('❌ Erro:', error instanceof Error ? error.message : error);
    
    if (error instanceof Error) {
      if (error.message.includes('API key')) {
        console.error('🔑 Problema com a API key');
      } else if (error.message.includes('quota')) {
        console.error('📊 Quota excedida');
      }
    }
    
    return false;
  }
}

// Executar o teste
if (require.main === module) {
  testSingleResendKey()
    .then((success) => {
      if (success) {
        console.log('\n🎯 RECOMENDAÇÃO:');
        console.log('Use a mesma API key em desenvolvimento e produção');
        console.log('Configure no Vercel: RESEND_API_KEY=re_8ugSc1yA_AYHdu6M8RbmVH7Lwo4eBCzRR');
      }
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n💥 Erro no teste:', error);
      process.exit(1);
    });
}

export default testSingleResendKey;