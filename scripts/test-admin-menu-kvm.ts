#!/usr/bin/env npx tsx

/**
 * Script para testar se o menu admin está funcionando em produção
 * Execute: npx tsx SCRIPTS/test-admin-menu-kvm.ts
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function testAdminMenu() {
  console.log('🔍 Testando Menu Admin em Produção...\n');

  try {
    // 1. Verificar usuários admin
    console.log('1️⃣ Verificando usuários admin...');
    const adminUsers = await prisma.user.findMany({
      where: { role: 'admin' },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        status: true,
        password: true
      }
    });

    console.log(`✅ Encontrados ${adminUsers.length} usuários admin:`);
    adminUsers.forEach(user => {
      console.log(`   - ${user.email} (${user.name}) - Status: ${user.status}`);
      console.log(`     Senha configurada: ${user.password ? '✅ Sim' : '❌ Não'}`);
    });

    if (adminUsers.length === 0) {
      console.log('❌ Nenhum usuário admin encontrado!');
      return;
    }

    console.log('\n2️⃣ Verificando configuração NextAuth...');
    
    // Verificar variáveis de ambiente
    const nextAuthUrl = process.env.NEXTAUTH_URL;
    const nextAuthSecret = process.env.NEXTAUTH_SECRET;
    const databaseUrl = process.env.DATABASE_URL;

    console.log(`   NEXTAUTH_URL: ${nextAuthUrl ? '✅ Configurado' : '❌ Não configurado'}`);
    console.log(`   NEXTAUTH_SECRET: ${nextAuthSecret ? '✅ Configurado' : '❌ Não configurado'}`);
    console.log(`   DATABASE_URL: ${databaseUrl ? '✅ Configurado' : '❌ Não configurado'}`);

    console.log('\n3️⃣ Testando conexão com banco...');
    const userCount = await prisma.user.count();
    console.log(`   Total de usuários: ${userCount}`);

    console.log('\n4️⃣ Verificando estrutura da tabela users...');
    const sampleUser = await prisma.user.findFirst({
      where: { role: 'admin' }
    });

    if (sampleUser) {
      console.log('   Campos disponíveis no usuário admin:');
      Object.keys(sampleUser).forEach(key => {
        const value = (sampleUser as any)[key];
        console.log(`     ${key}: ${typeof value} ${value ? '✅' : '❌'}`);
      });
    }

    console.log('\n5️⃣ Instruções para testar o menu admin:');
    console.log('   1. Acesse: http://xookowgkgwwgws4ocwg0gc0k.72.60.195.200.sslip.io/auth/signin');
    console.log('   2. Faça login com um dos usuários admin:');
    adminUsers.forEach(user => {
      console.log(`      - Email: ${user.email}`);
    });
    console.log('   3. Após o login, vá para: http://xookowgkgwwgws4ocwg0gc0k.72.60.195.200.sslip.io/dashboard');
    console.log('   4. Verifique se aparece a seção "Administração" na sidebar');
    console.log('   5. Teste acessar: http://xookowgkgwwgws4ocwg0gc0k.72.60.195.200.sslip.io/admin/users');

    console.log('\n6️⃣ Possíveis problemas:');
    console.log('   - Se o menu não aparecer, verifique se o role está sendo passado na sessão');
    console.log('   - Verifique se o componente AdminMenu está sendo renderizado');
    console.log('   - Confirme se a sessão NextAuth está funcionando corretamente');

    console.log('\n✅ Teste concluído!');

  } catch (error) {
    console.error('❌ Erro durante o teste:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Executar o teste
testAdminMenu().catch(console.error);