#!/usr/bin/env tsx

/**
 * Teste de cadastro de usuário com envio de emails
 */

import { config } from 'dotenv';

// Carregar variáveis de ambiente
config({ path: '.env.local' });

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { sendEmail, getWelcomeEmailTemplate, getAdminNewUserNotificationTemplate } from '../src/lib/email';

const prisma = new PrismaClient();

async function testUserRegistration() {
  console.log('🧪 Testando cadastro de usuário com emails...\n');

  try {
    const testEmail = `teste.${Date.now()}@example.com`;
    const testName = 'Usuário Teste';
    const testPassword = '123456';

    console.log('👤 Criando usuário de teste...');
    console.log('📧 Email:', testEmail);
    console.log('👤 Nome:', testName);

    // 1. Criar usuário
    const hashedPassword = await bcrypt.hash(testPassword, 10);
    
    const trialEndsAt = new Date();
    trialEndsAt.setDate(trialEndsAt.getDate() + 7);

    const user = await prisma.user.create({
      data: {
        name: testName,
        email: testEmail,
        password: hashedPassword,
        status: 'active',
        licenseStatus: 'trial',
        trialEndsAt,
      },
    });

    console.log('✅ Usuário criado com sucesso!');
    console.log('🆔 ID:', user.id);

    // 2. Enviar email de boas-vindas
    console.log('\n📧 Enviando email de boas-vindas...');
    
    try {
      await sendEmail({
        to: user.email,
        subject: '🎉 Bem-vindo ao Finanças Zen!',
        html: getWelcomeEmailTemplate(user.name || 'Usuário'),
      });
      console.log('✅ Email de boas-vindas enviado!');
    } catch (emailError) {
      console.error('❌ Erro ao enviar email de boas-vindas:', emailError);
    }

    // 3. Enviar notificação ao admin
    console.log('\n📧 Enviando notificação ao admin...');
    
    try {
      const adminEmail = process.env.ADMIN_EMAIL || 'chorstconsult@gmail.com';
      await sendEmail({
        to: adminEmail,
        subject: '🔔 Novo Usuário Cadastrado - Teste',
        html: getAdminNewUserNotificationTemplate(
          user.name || 'Usuário',
          user.email,
          user.id
        ),
      });
      console.log('✅ Notificação ao admin enviada!');
    } catch (emailError) {
      console.error('❌ Erro ao enviar notificação ao admin:', emailError);
    }

    // 4. Limpar usuário de teste
    console.log('\n🧹 Removendo usuário de teste...');
    await prisma.user.delete({
      where: { id: user.id }
    });
    console.log('✅ Usuário de teste removido!');

  } catch (error) {
    console.error('❌ Erro durante o teste:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Executar o teste
if (require.main === module) {
  testUserRegistration()
    .then(() => {
      console.log('\n🎉 Teste de cadastro concluído com sucesso!');
      console.log('📧 Verifique sua caixa de entrada para os emails enviados.');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n💥 Erro no teste:', error);
      process.exit(1);
    });
}

export default testUserRegistration;