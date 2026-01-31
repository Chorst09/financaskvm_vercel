import dotenv from 'dotenv';

// Carregar variáveis de ambiente
dotenv.config({ path: '.env.local' });

async function testResendKey() {
  console.log('🧪 Testando chave do Resend...\n');
  
  const apiKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.RESEND_FROM_EMAIL;
  
  console.log('🔑 RESEND_API_KEY:', apiKey ? `${apiKey.substring(0, 10)}...` : '❌ NÃO CONFIGURADA');
  console.log('📨 RESEND_FROM_EMAIL:', fromEmail || '❌ NÃO CONFIGURADA');
  console.log('');
  
  if (!apiKey) {
    console.log('❌ Chave do Resend não encontrada!');
    console.log('💡 Configure RESEND_API_KEY no arquivo .env.local');
    return;
  }
  
  if (apiKey.startsWith('re_SuaChave')) {
    console.log('❌ Chave do Resend é um placeholder!');
    console.log('💡 Substitua por uma chave real do Resend');
    return;
  }
  
  try {
    console.log('📦 Importando Resend...');
    const { Resend } = await import('resend');
    
    console.log('🔧 Inicializando cliente...');
    const resend = new Resend(apiKey);
    
    console.log('📧 Enviando email de teste...');
    const result = await resend.emails.send({
      from: fromEmail || 'Teste <onboarding@resend.dev>',
      to: 'gabrielchorst@gmail.com',
      subject: '🧪 Teste Direto da Chave Resend',
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px;">
          <h2>🧪 Teste da Chave Resend</h2>
          <p>Este email foi enviado diretamente via script para testar a chave do Resend.</p>
          <p><strong>Horário:</strong> ${new Date().toLocaleString('pt-BR')}</p>
          <p><strong>Remetente:</strong> ${fromEmail}</p>
          <div style="background: #f0f9ff; padding: 15px; border-radius: 5px; margin: 20px 0;">
            <p style="color: #0369a1; margin: 0;">
              ✅ Se você recebeu este email, a chave está funcionando!
            </p>
          </div>
        </div>
      `,
    });
    
    console.log('✅ Email enviado com sucesso!');
    console.log('📊 Resultado:', JSON.stringify(result, null, 2));
    console.log('');
    console.log('🔍 Verifique sua caixa de entrada e pasta de spam!');
    
  } catch (error: any) {
    console.log('❌ Erro ao enviar email:');
    console.log('📋 Detalhes:', error.message);
    console.log('🔧 Status:', error.status);
    console.log('📄 Resposta:', error.response?.data || 'N/A');
    
    if (error.message.includes('API key')) {
      console.log('');
      console.log('💡 Possíveis soluções:');
      console.log('1. Verifique se a chave está correta');
      console.log('2. Gere uma nova chave no dashboard do Resend');
      console.log('3. Confirme que a conta não está suspensa');
    }
    
    if (error.message.includes('domain')) {
      console.log('');
      console.log('💡 Problema com domínio:');
      console.log('1. Verifique se financaszen.com.br está verificado');
      console.log('2. Use onboarding@resend.dev temporariamente');
      console.log('3. Confirme registros DNS do domínio');
    }
  }
}

testResendKey().catch(console.error);