#!/usr/bin/env node

const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function criarAdmin() {
  console.log('👤 CRIANDO USUÁRIO ADMINISTRADOR');
  console.log('================================');
  console.log('');

  const email = 'chorstconsult@gmail.com';
  const senha = 'Chorst@2025';
  const nome = 'Carlos Horst';

  try {
    // Verificar se usuário já existe
    const usuarioExistente = await prisma.user.findUnique({
      where: { email: email }
    });

    if (usuarioExistente) {
      console.log('⚠️  Usuário já existe. Atualizando senha...');
      
      // Hash da senha
      const senhaHash = await bcrypt.hash(senha, 10);
      
      // Atualizar usuário
      await prisma.user.update({
        where: { email: email },
        data: {
          password: senhaHash,
          role: 'admin',
          name: nome
        }
      });
      
      console.log('✅ Senha atualizada com sucesso!');
    } else {
      console.log('📝 Criando novo usuário...');
      
      // Hash da senha
      const senhaHash = await bcrypt.hash(senha, 10);
      
      // Criar usuário
      await prisma.user.create({
        data: {
          id: 'chorst_admin_001',
          email: email,
          name: nome,
          password: senhaHash,
          role: 'admin'
        }
      });
      
      console.log('✅ Usuário criado com sucesso!');
    }

    console.log('');
    console.log('================================');
    console.log('✅ USUÁRIO ADMINISTRADOR PRONTO');
    console.log('================================');
    console.log('');
    console.log('🌐 Acesse: http://72.60.195.200');
    console.log('📧 Email: ' + email);
    console.log('🔑 Senha: ' + senha);
    console.log('');
    console.log('⚠️  IMPORTANTE: Altere a senha após o primeiro login!');
    console.log('');

  } catch (error) {
    console.error('❌ Erro ao criar usuário:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

criarAdmin();
