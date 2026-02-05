#!/usr/bin/env node

/**
 * Script para criar o usuário chorstconsult@gmail.com como admin
 * Execute: npx tsx SCRIPTS/create-chorst-admin.ts
 */

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function createChorstAdmin() {
  console.log('🔄 Criando usuário admin chorstconsult@gmail.com...');
  
  try {
    // Verificar se o usuário já existe
    const existingUser = await prisma.user.findUnique({
      where: { email: 'chorstconsult@gmail.com' }
    });

    if (existingUser) {
      console.log('👤 Usuário já existe, atualizando para admin...');
      
      // Atualizar senha e tornar admin
      const hashedPassword = await bcrypt.hash('Chorst@2025', 12);
      
      const updatedUser = await prisma.user.update({
        where: { email: 'chorstconsult@gmail.com' },
        data: {
          password: hashedPassword,
          role: 'admin',
          status: 'active',
          licenseStatus: 'premium',
          licenseExpiry: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 ano
          trialEndsAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
          updatedAt: new Date()
        }
      });
      
      console.log('✅ Usuário atualizado com sucesso!');
      console.log('📧 Email:', updatedUser.email);
      console.log('🔑 Role:', updatedUser.role);
      console.log('📊 Status:', updatedUser.status);
      
    } else {
      console.log('📝 Criando novo usuário admin...');
      
      // Criar hash da senha
      const hashedPassword = await bcrypt.hash('Chorst@2025', 12);
      
      const newUser = await prisma.user.create({
        data: {
          email: 'chorstconsult@gmail.com',
          name: 'Chorst Consulting',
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
    }

    console.log('\n🔐 Credenciais de acesso:');
    console.log('Email: chorstconsult@gmail.com');
    console.log('Senha: Chorst@2025');

  } catch (error) {
    console.error('❌ Erro ao criar usuário admin:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

createChorstAdmin();