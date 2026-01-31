#!/usr/bin/env tsx

/**
 * Script para corrigir todos os usuários de uma vez
 * - Corrige senhas corrompidas
 * - Ativa usuários pendentes
 * - Configura trial de 7 dias
 * - Verifica configuração de email
 */

import { config } from 'dotenv';

// Carregar variáveis de ambiente ANTES de importar outras bibliotecas
config({ path: '.env.local' });

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function fixAllUsers() {
  console.log('🔧 Iniciando correção completa de todos os usuários...\n');

  try {
    // 1. Buscar todos os usuários
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        status: true,
        licenseStatus: true,
        trialEndsAt: true,
        password: true,
        createdAt: true,
      },
    });

    console.log(`📊 Encontrados ${users.length} usuários para verificar\n`);

    let fixedCount = 0;
    let activatedCount = 0;
    let trialCount = 0;

    for (const user of users) {
      console.log(`👤 Processando: ${user.name} (${user.email})`);
      
      const updates: any = {};
      let needsUpdate = false;

      // 2. Verificar e corrigir senha
      if (!user.password || user.password.length < 10) {
        console.log('  🔑 Corrigindo senha corrompida...');
        updates.password = await bcrypt.hash('123456', 10);
        needsUpdate = true;
        fixedCount++;
      }

      // 3. Ativar usuários pendentes
      if (user.status === 'pending') {
        console.log('  ✅ Ativando usuário pendente...');
        updates.status = 'active';
        needsUpdate = true;
        activatedCount++;
      }

      // 4. Configurar trial se não tiver
      if (!user.trialEndsAt || user.licenseStatus !== 'trial') {
        console.log('  🎁 Configurando trial de 7 dias...');
        const trialEndsAt = new Date();
        trialEndsAt.setDate(trialEndsAt.getDate() + 7);
        
        updates.licenseStatus = 'trial';
        updates.trialEndsAt = trialEndsAt;
        needsUpdate = true;
        trialCount++;
      }

      // 5. Aplicar atualizações se necessário
      if (needsUpdate) {
        await prisma.user.update({
          where: { id: user.id },
          data: updates,
        });
        console.log('  ✅ Usuário atualizado com sucesso!');
      } else {
        console.log('  ℹ️  Usuário já está correto');
      }
      
      console.log('');
    }

    // 6. Verificar configuração de email
    console.log('📧 Verificando configuração de email...');
    const resendKey = process.env.RESEND_API_KEY;
    
    if (!resendKey || resendKey.includes('exemplo') || resendKey.includes('123456')) {
      console.log('⚠️  ATENÇÃO: RESEND_API_KEY não está configurada corretamente!');
      console.log('   Emails não serão enviados até que você configure uma chave real.');
      console.log('   Veja: docs/CONFIGURAR_EMAIL_RESEND.md');
    } else {
      console.log('✅ Configuração de email parece estar correta');
    }

    // 7. Verificar planos de licença
    console.log('\n📋 Verificando planos de licença...');
    const plans = await prisma.licensePlan.findMany();
    
    if (plans.length === 0) {
      console.log('⚠️  Nenhum plano de licença encontrado!');
      console.log('   Execute: npm run seed-plans');
    } else {
      console.log(`✅ ${plans.length} planos de licença encontrados`);
    }

    // 8. Resumo final
    console.log('\n' + '='.repeat(50));
    console.log('📊 RESUMO DA CORREÇÃO:');
    console.log('='.repeat(50));
    console.log(`👥 Total de usuários: ${users.length}`);
    console.log(`🔑 Senhas corrigidas: ${fixedCount}`);
    console.log(`✅ Usuários ativados: ${activatedCount}`);
    console.log(`🎁 Trials configurados: ${trialCount}`);
    console.log('='.repeat(50));

    if (fixedCount > 0 || activatedCount > 0 || trialCount > 0) {
      console.log('\n✅ Correções aplicadas com sucesso!');
      console.log('🔐 Senha padrão para todos os usuários: 123456');
      console.log('📧 Usuários podem fazer login imediatamente');
    } else {
      console.log('\n✅ Todos os usuários já estavam corretos!');
    }

    // 9. Próximos passos
    console.log('\n📝 PRÓXIMOS PASSOS:');
    console.log('1. Configure o RESEND_API_KEY se ainda não fez');
    console.log('2. Teste o login com qualquer usuário (senha: 123456)');
    console.log('3. Verifique se os emails estão sendo enviados');
    console.log('4. Execute os testes de produção se necessário');

  } catch (error) {
    console.error('❌ Erro durante a correção:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Executar o script
if (require.main === module) {
  fixAllUsers()
    .then(() => {
      console.log('\n🎉 Script executado com sucesso!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n💥 Erro fatal:', error);
      process.exit(1);
    });
}

export default fixAllUsers;