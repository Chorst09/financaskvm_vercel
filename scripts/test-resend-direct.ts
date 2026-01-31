#!/usr/bin/env tsx

/**
 * Teste direto da API do Resend
 */

import { Resend } from 'resend';

async function testResendDirect() {
  console.log('🧪 Testando Resend diretamente...\n');

  const apiKey = 're_8ugSc1yA_AYHdu6M8RbmVH7Lwo4eBCzRR';
  console.log('🔑 Usando API Key:', `${apiKey.substring(0, 10)}...`);

  try {
    const resend = new Resend(apiKey);

    console.log('\n📧 Enviando email de teste...');
    
    const result = await resend.emails.send({
      from: 'Finanças Zen <onboarding@resend.dev>',
      to: 'gabrielchorst@gmail.com',
      subject: '🧪 Teste Direto do Resend - Finanças Zen',
      html: `
        <h1>🎉 Email de Teste</h1>
        <p>Este é um teste direto da API do Resend.</p>
        <p>Se você recebeu este email, o sistema está funcionando perfeitamente!</p>
        <p><strong>Data/Hora:</strong> ${new Date().toLocaleString('pt-BR')}</p>
      `
    });

    console.log('✅ Email enviado com sucesso!');
    console.log('📧 ID do email:', result.data?.id);
    console.log('📬 Resultado completo:', result);

  } catch (error) {
    console.error('❌ Erro ao enviar email:', error);
    
    if (error instanceof Error) {
      console.error('📝 Mensagem:', error.message);
    }
  }
}

// Executar o teste
if (require.main === module) {
  testResendDirect()
    .then(() => {
      console.log('\n🎉 Teste concluído!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n💥 Erro no teste:', error);
      process.exit(1);
    });
}

export default testResendDirect;