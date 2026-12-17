#!/usr/bin/env tsx

/**
 * Teste das duas API keys do Resend (local e produção)
 */

import { Resend } from 'resend';

async function testResendKey(keyName: string, apiKey: string) {
  console.log(`\n🧪 Testando ${keyName}...`);
  console.log('🔑 API Key:', `${apiKey.substring(0, 10)}...`);

  try {
    const resend = new Resend(apiKey);

    const result = await resend.emails.send({
      from: 'Finanças Zen <onboarding@resend.dev>',
      to: 'gabrielchorst@gmail.com',
      subject: `🧪 Teste ${keyName} - Finanças Zen`,
      html: `
        <h1>Teste de API Key</h1>
        <p>Este é um teste da API key: <strong>${keyName}</strong></p>
        <p>Enviado em: ${new Date().toLocaleString('pt-BR')}</p>
      `
    });

    console.log('✅ Email enviado com sucesso!');
    console.log('📧 ID:', result.data?.id);
    
    // Verificar quota
    if (result.headers) {
      const dailyQuota = result.headers['x-resend-daily-quota'];
      const monthlyQuota = result.headers['x-resend-monthly-quota'];
      
      if (dailyQuota || monthlyQuota) {
        console.log('📊 Quota:');
        if (dailyQuota) console.log('  📅 Diária:', dailyQuota);
        if (monthlyQuota) console.log('  📆 Mensal:', monthlyQuota);
      }
    }

    return true;

  } catch (error) {
    console.error('❌ Erro:', error instanceof Error ? error.message : error);
    
    if (error instanceof Error) {
      if (error.message.includes('API key')) {
        console.error('🔑 API key inválida ou expirada');
      } else if (error.message.includes('quota')) {
        console.error('📊 Quota excedida');
      } else if (error.message.includes('domain')) {
        console.error('🌐 Problema de domínio');
      }
    }
    
    return false;
  }
}

async function testBothKeys() {
  console.log('🧪 Testando ambas as API keys do Resend...');

  // API key local (desenvolvimento)
  const localKey = 're_8ugSc1yA_AYHdu6M8RbmVH7Lwo4eBCzRR';
  const localResult = await testResendKey('LOCAL (Desenvolvimento)', localKey);

  // API key produção
  const prodKey = 're_QVnNPw2W_9GaCgRbtaFV6x94ErTruAup2';
  const prodResult = await testResendKey('PRODUÇÃO', prodKey);

  console.log('\n' + '='.repeat(50));
  console.log('📊 RESUMO DOS TESTES:');
  console.log('='.repeat(50));
  console.log(`🏠 Local (Desenvolvimento): ${localResult ? '✅ FUNCIONANDO' : '❌ FALHOU'}`);
  console.log(`🌐 Produção: ${prodResult ? '✅ FUNCIONANDO' : '❌ FALHOU'}`);
  
  if (!prodResult) {
    console.log('\n⚠️ PROBLEMA IDENTIFICADO:');
    console.log('A API key de produção não está funcionando!');
    console.log('');
    console.log('🔧 SOLUÇÕES:');
    console.log('1. Verificar se a API key de produção está correta no Resend');
    console.log('2. Gerar uma nova API key no painel do Resend');
    console.log('3. Atualizar a variável RESEND_API_KEY no .env do servidor (VPS)');
    console.log('4. Verificar se a conta do Resend não foi suspensa');
  }
}

// Executar o teste
if (require.main === module) {
  testBothKeys()
    .then(() => {
      console.log('\n🎉 Testes concluídos!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n💥 Erro nos testes:', error);
      process.exit(1);
    });
}

export default testBothKeys;