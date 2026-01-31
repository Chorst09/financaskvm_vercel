#!/usr/bin/env tsx

/**
 * Script para testar o sistema de email
 */

import { config } from 'dotenv';

// Carregar variáveis de ambiente ANTES de importar outras bibliotecas
config({ path: '.env.local' });

// Definir explicitamente a API key se não foi carregada
if (!process.env.RESEND_API_KEY) {
  process.env.RESEND_API_KEY = 're_8ugSc1yA_AYHdu6M8RbmVH7Lwo4eBCzRR';
}

// Agora importar as bibliotecas que dependem das variáveis de ambiente
import { sendEmail, getWelcomeEmailTemplate } from '../src/lib/email';

async function testEmailSystem() {
  console.log('🧪 Testando sistema de email...\n');

  try {
    // 1. Verificar se a API key está configurada
    const apiKey = process.env.RESEND_API_KEY;
    console.log('🔑 RESEND_API_KEY:', apiKey ? `${apiKey.substring(0, 10)}...` : 'NÃO CONFIGURADA');

    if (!apiKey || apiKey.includes('exemplo') || apiKey.includes('123456')) {
      console.log('❌ API key não está configurada corretamente!');
      return;
    }

    // 2. Testar envio de email
    console.log('\n📧 Enviando email de teste...');
    
    const testEmail = 'gabrielchorst@gmail.com'; // Usando seu email
    const welcomeHtml = getWelcomeEmailTemplate('Gabriel Teste');
    
    const result = await sendEmail({
      to: testEmail,
      subject: '🧪 Teste do Sistema de Email - Finanças Zen',
      html: welcomeHtml
    });

    if (result) {
      console.log('✅ Email enviado com sucesso!');
      console.log('📧 ID do email:', result.data?.id);
      console.log('📬 Destinatário:', testEmail);
    } else {
      console.log('⚠️ Email não foi enviado (sem erro)');
    }

  } catch (error) {
    console.error('❌ Erro ao testar email:', error);
  }
}

// Executar o teste
if (require.main === module) {
  testEmailSystem()
    .then(() => {
      console.log('\n🎉 Teste concluído!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n💥 Erro no teste:', error);
      process.exit(1);
    });
}

export default testEmailSystem;