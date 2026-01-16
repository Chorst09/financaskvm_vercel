#!/usr/bin/env ts-node

/**
 * Script para testar envio de email de convite
 * 
 * Uso:
 *   npm run ts-node scripts/test-email-invite.ts
 */

import { sendEmail } from '../src/lib/email';

async function testEmailInvite() {
  console.log('🧪 Testando envio de email de convite...\n');

  // Email de teste
  const testEmail = 'chorstconsult@gmail.com'; // Substitua pelo seu email
  const inviterName = 'Carlos Horst';
  const familyName = 'Família Teste';
  const token = 'test-token-123';
  const inviteLink = `http://localhost:3003/families/accept-invite/${token}`;

  console.log('📧 Enviando para:', testEmail);
  console.log('🔗 Link do convite:', inviteLink);
  console.log('');

  try {
    const result = await sendEmail({
      to: testEmail,
      subject: `Convite para ${familyName} no Finanças Zen`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>Você foi convidado para ${familyName}!</h2>
          <p>${inviterName} convidou você para fazer parte da família <strong>${familyName}</strong> no Finanças Zen.</p>
          <p>Como <strong>Membro</strong>, você poderá editar os dados financeiros da família.</p>
          <div style="margin: 30px 0;">
            <a href="${inviteLink}" style="background-color: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
              Aceitar Convite
            </a>
          </div>
          <p style="color: #666; font-size: 14px;">Este convite expira em 48 horas.</p>
          <p style="color: #666; font-size: 14px;">Se você não esperava este convite, pode ignorar este email.</p>
        </div>
      `
    });

    console.log('✅ Email enviado com sucesso!');
    console.log('📊 Resultado:', result);
    
  } catch (error: any) {
    console.error('❌ Erro ao enviar email:', error);
    
    if (error.message?.includes('domain')) {
      console.log('\n⚠️  PROBLEMA IDENTIFICADO: Domínio não verificado');
      console.log('');
      console.log('O Resend precisa que você verifique o domínio "financaszen.com.br"');
      console.log('ou use um domínio de teste do Resend.');
      console.log('');
      console.log('SOLUÇÕES:');
      console.log('1. Verificar domínio no Resend: https://resend.com/domains');
      console.log('2. Ou usar domínio de teste: onboarding@resend.dev');
      console.log('');
    }
    
    if (error.statusCode) {
      console.log('Status Code:', error.statusCode);
    }
    
    if (error.message) {
      console.log('Mensagem:', error.message);
    }
  }
}

testEmailInvite()
  .then(() => {
    console.log('\n✅ Teste concluído');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Erro no teste:', error);
    process.exit(1);
  });
