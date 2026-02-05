#!/usr/bin/env node

/**
 * Script para verificar usuários no sistema KVM
 * Execute: npx tsx SCRIPTS/check-users-kvm.ts
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkUsers() {
  console.log('🔍 Verificando usuários no sistema...\n');
  
  try {
    // Buscar todos os usuários
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        status: true,
        licenseStatus: true,
        licenseExpiry: true,
        createdAt: true,
        googleDriveConnected: true
      },
      orderBy: { createdAt: 'desc' }
    });

    if (users.length === 0) {
      console.log('❌ Nenhum usuário encontrado no sistema');
      return;
    }

    console.log(`📊 Total de usuários: ${users.length}\n`);

    users.forEach((user, index) => {
      console.log(`${index + 1}. 👤 ${user.name || 'Sem nome'}`);
      console.log(`   📧 Email: ${user.email}`);
      console.log(`   🔑 Role: ${user.role}`);
      console.log(`   📊 Status: ${user.status}`);
      console.log(`   💎 Licença: ${user.licenseStatus}`);
      console.log(`   📅 Criado: ${user.createdAt.toLocaleDateString('pt-BR')}`);
      console.log(`   🔗 Google Drive: ${user.googleDriveConnected ? 'Conectado' : 'Não conectado'}`);
      
      if (user.licenseExpiry) {
        console.log(`   ⏰ Licença expira: ${user.licenseExpiry.toLocaleDateString('pt-BR')}`);
      }
      
      console.log('');
    });

    // Estatísticas
    const adminCount = users.filter(u => u.role === 'admin').length;
    const activeCount = users.filter(u => u.status === 'active').length;
    const premiumCount = users.filter(u => u.licenseStatus === 'premium').length;

    console.log('📈 Estatísticas:');
    console.log(`   👑 Administradores: ${adminCount}`);
    console.log(`   ✅ Usuários ativos: ${activeCount}`);
    console.log(`   💎 Usuários premium: ${premiumCount}`);

    // Verificar usuários específicos
    const carlosUser = users.find(u => u.email === 'carloshjlg@gmail.com');
    const chorstUser = users.find(u => u.email === 'chorstconsult@gmail.com');

    console.log('\n🎯 Usuários específicos:');
    
    if (carlosUser) {
      console.log(`✅ carloshjlg@gmail.com - Role: ${carlosUser.role}, Status: ${carlosUser.status}`);
    } else {
      console.log('❌ carloshjlg@gmail.com - NÃO ENCONTRADO');
    }

    if (chorstUser) {
      console.log(`✅ chorstconsult@gmail.com - Role: ${chorstUser.role}, Status: ${chorstUser.status}`);
    } else {
      console.log('❌ chorstconsult@gmail.com - NÃO ENCONTRADO');
    }

  } catch (error) {
    console.error('❌ Erro ao verificar usuários:', error);
    
    // Verificar se é erro de conexão com banco
    if (error.message?.includes('connect')) {
      console.log('\n💡 Dicas para resolver erro de conexão:');
      console.log('1. Verificar se PostgreSQL está rodando: docker ps | grep postgres');
      console.log('2. Verificar DATABASE_URL nas variáveis de ambiente');
      console.log('3. Verificar se as tabelas foram criadas: npx prisma db push');
    }
    
  } finally {
    await prisma.$disconnect();
  }
}

checkUsers();