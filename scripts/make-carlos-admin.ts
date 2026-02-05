#!/usr/bin/env node

/**
 * Script para tornar o usuário carloshjlg@gmail.com admin
 * Execute: npx tsx SCRIPTS/make-carlos-admin.ts
 */

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function makeCarlosAdmin() {
  console.log('🔄 Alterando usuário carloshjlg@gmail.com para admin...');
  
  try {
    // Verificar se o usuário existe
    const existingUser = await prisma.user.findUnique({
      where: { email: 'carloshjlg@gmail.com' }
    });

    if (!existingUser) {
      console.log('❌ Usuário carloshjlg@gmail.com não encontrado');
      console.log('📝 Criando usuário admin...');
      
      // Criar usuário admin se não existir
      const hashedPassword = await bcrypt.hash('Chorst@2025', 12);
      
      const newUser = await prisma.user.create({
        data: {
          email: 'carloshjlg@gmail.com',
          name: 'Carlos Admin',
          password: hashedPassword,
          role: 'admin',
          status: 'active',
          licenseStatus: 'premium',
          licenseExpiry: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 ano
          trialEndsAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
          googleDriveConnected: false,
          createdAt: new Date(),
          updatedAt: new Date()
        }
      });
      
      console.log('✅ Usuário admin criado com sucesso!');
      console.log('📧 Email:', newUser.email);
      console.log('👤 Nome:', newUser.name);
      console.log('🔑 Role:', newUser.role);
      console.log('📊 Status:', newUser.status);
      console.log('💎 Licença:', newUser.licenseStatus);
      
    } else {
      console.log('👤 Usuário encontrado, atualizando para admin...');
      
      // Atualizar usuário existente para admin
      const updatedUser = await prisma.user.update({
        where: { email: 'carloshjlg@gmail.com' },
        data: {
          role: 'admin',
          status: 'active',
          licenseStatus: 'premium',
          licenseExpiry: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 ano
          trialEndsAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
          updatedAt: new Date()
        }
      });
      
      console.log('✅ Usuário atualizado para admin com sucesso!');
      console.log('📧 Email:', updatedUser.email);
      console.log('👤 Nome:', updatedUser.name);
      console.log('🔑 Role:', updatedUser.role);
      console.log('📊 Status:', updatedUser.status);
      console.log('💎 Licença:', updatedUser.licenseStatus);
    }

    // Verificar se há outros usuários admin
    const adminUsers = await prisma.user.findMany({
      where: { role: 'admin' },
      select: { email: true, name: true, status: true }
    });

    console.log('\n📋 Usuários admin no sistema:');
    adminUsers.forEach((admin, index) => {
      console.log(`${index + 1}. ${admin.email} (${admin.name}) - Status: ${admin.status}`);
    });

    // Contar total de usuários
    const totalUsers = await prisma.user.count();
    console.log(`\n📊 Total de usuários no sistema: ${totalUsers}`);

  } catch (error) {
    console.error('❌ Erro ao alterar usuário para admin:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

makeCarlosAdmin();