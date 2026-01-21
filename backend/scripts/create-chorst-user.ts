#!/usr/bin/env tsx

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function createChorstUser() {
  console.log('🔐 Criando/Atualizando usuário chorstconsult@gmail.com...');

  const email = 'chorstconsult@gmail.com';
  const password = 'Chorst@2025';
  const hashedPassword = await bcrypt.hash(password, 10);

  try {
    // Verificar se o usuário já existe
    const existingUser = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        name: true,
        status: true,
        licenseStatus: true,
        role: true
      }
    });

    if (existingUser) {
      console.log('👤 Usuário já existe. Atualizando senha...');
      
      // Atualizar senha e garantir que está ativo
      const updatedUser = await prisma.user.update({
        where: { email },
        data: {
          password: hashedPassword,
          status: 'active',
          licenseStatus: 'active',
          role: 'admin',
          licenseExpiry: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000) // 1 ano
        }
      });
      
      console.log('✅ Usuário atualizado com sucesso!');
      console.log('👤 Dados atualizados:', {
        id: updatedUser.id,
        email: updatedUser.email,
        name: updatedUser.name,
        role: updatedUser.role,
        status: updatedUser.status,
        licenseStatus: updatedUser.licenseStatus
      });
    } else {
      console.log('🆕 Criando novo usuário...');
      
      // Criar novo usuário
      const newUser = await prisma.user.create({
        data: {
          email,
          name: 'Carlos Horst',
          password: hashedPassword,
          role: 'admin',
          status: 'active',
          licenseStatus: 'active',
          licenseExpiry: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 ano
          image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=carlos',
        }
      });
      
      console.log('✅ Usuário criado com sucesso!');
      console.log('👤 Novo usuário:', {
        id: newUser.id,
        email: newUser.email,
        name: newUser.name,
        role: newUser.role,
        status: newUser.status,
        licenseStatus: newUser.licenseStatus
      });
    }

    console.log('');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🔑 CREDENCIAIS DE LOGIN:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📧 Email:', email);
    console.log('🔒 Senha:', password);
    console.log('👤 Role: admin');
    console.log('📊 Status: active');
    console.log('🎫 Licença: active (1 ano)');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('✅ Você já pode fazer login com essas credenciais!');
    console.log('');

  } catch (error) {
    console.error('❌ Erro ao criar/atualizar usuário:', error);
    throw error;
  }
}

createChorstUser()
  .catch((e) => {
    console.error('❌ Erro:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });