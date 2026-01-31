#!/usr/bin/env tsx

/**
 * Teste da API de forgot-password
 */

import { config } from 'dotenv';

// Carregar variáveis de ambiente
config({ path: '.env.local' });

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function testForgotPasswordAPI() {
  console.log('🧪 Testando API de forgot-password...\n');

  try {
    // 1. Verificar se existe um usuário para teste
    const testEmail = 'gabrielchorst@gmail.com';
    
    console.log('👤 Verificando usuário de teste...');
    const user = await prisma.user.findUnique({
      where: { email: testEmail },
      select: {
        id: true,
        email: true,
        name: true,
        resetToken: true,
        resetTokenExpiry: true
      }
    });

    if (!user) {
      console.log('❌ Usuário de teste não encontrado!');
      console.log('📧 Email procurado:', testEmail);
      return;
    }

    console.log('✅ Usuário encontrado:');
    console.log('🆔 ID:', user.id);
    console.log('📧 Email:', user.email);
    console.log('👤 Nome:', user.name);
    console.log('🔑 Token atual:', user.resetToken ? 'Existe' : 'Nenhum');

    // 2. Simular chamada para a API
    console.log('\n📡 Simulando chamada para API...');
    
    const apiUrl = process.env.NEXTAUTH_URL || 'http://localhost:3003';
    const fullUrl = `${apiUrl}/api/auth/forgot-password`;
    
    console.log('🌐 URL da API:', fullUrl);

    try {
      const response = await fetch(fullUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        },
        body: JSON.stringify({
          email: testEmail
        })
      });

      console.log('📊 Status da resposta:', response.status);
      
      const responseData = await response.json();
      console.log('📄 Resposta da API:', JSON.stringify(responseData, null, 2));

      // 3. Verificar se o token foi gerado no banco
      console.log('\n🔍 Verificando token no banco...');
      
      const updatedUser = await prisma.user.findUnique({
        where: { email: testEmail },
        select: {
          resetToken: true,
          resetTokenExpiry: true
        }
      });

      if (updatedUser?.resetToken) {
        console.log('✅ Token gerado no banco:');
        console.log('🔑 Token:', updatedUser.resetToken);
        console.log('⏰ Expira em:', updatedUser.resetTokenExpiry?.toLocaleString('pt-BR'));
        
        // Gerar URL de reset
        const resetUrl = `${apiUrl}/auth/reset-password?token=${updatedUser.resetToken}`;
        console.log('🔗 URL de reset:', resetUrl);
      } else {
        console.log('❌ Token não foi gerado no banco!');
      }

    } catch (fetchError) {
      console.error('❌ Erro na chamada da API:', fetchError);
      
      if (fetchError instanceof Error) {
        if (fetchError.message.includes('ECONNREFUSED')) {
          console.error('🔌 Servidor não está rodando localmente');
          console.error('💡 Inicie o servidor com: npm run dev');
        }
      }
    }

  } catch (error) {
    console.error('❌ Erro durante o teste:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Executar o teste
if (require.main === module) {
  testForgotPasswordAPI()
    .then(() => {
      console.log('\n🎉 Teste concluído!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n💥 Erro no teste:', error);
      process.exit(1);
    });
}

export default testForgotPasswordAPI;