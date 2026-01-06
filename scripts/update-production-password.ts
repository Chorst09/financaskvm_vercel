import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

// Usar a URL de produção diretamente
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DATABASE_URL
    }
  }
});

async function updateProductionPassword() {
  try {
    console.log('🔍 Conectando ao banco de produção...');
    console.log('🌍 Database URL:', process.env.DATABASE_URL ? 'Definida' : 'Não definida');

    // Verificar conexão
    await prisma.$connect();
    console.log('✅ Conectado ao banco de produção');

    // Listar usuários existentes
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        status: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    console.log(`\n👥 Usuários no banco de produção: ${users.length}`);
    users.forEach((user, index) => {
      console.log(`${index + 1}. ${user.email} (${user.name}) - Role: ${user.role}`);
    });

    // Atualizar senha do admin principal
    const newPassword = 'admin123';
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    console.log('\n🔄 Atualizando senhas no banco de produção...');

    // Atualizar admin@financas.com
    try {
      const adminUser = await prisma.user.update({
        where: { email: 'admin@financas.com' },
        data: { password: hashedPassword },
        select: { id: true, email: true, name: true }
      });
      console.log('✅ Senha atualizada para admin@financas.com');
    } catch (error) {
      console.log('⚠️ admin@financas.com não encontrado, criando...');
      
      // Criar usuário admin se não existir
      const newAdmin = await prisma.user.create({
        data: {
          email: 'admin@financas.com',
          name: 'Administrador',
          password: hashedPassword,
          role: 'admin',
          status: 'active',
          licenseStatus: 'active'
        }
      });
      console.log('✅ Usuário admin@financas.com criado');
    }

    // Atualizar chorstconsult@gmail.com se existir
    try {
      const chorstUser = await prisma.user.update({
        where: { email: 'chorstconsult@gmail.com' },
        data: { password: hashedPassword },
        select: { id: true, email: true, name: true }
      });
      console.log('✅ Senha atualizada para chorstconsult@gmail.com');
    } catch (error) {
      console.log('⚠️ chorstconsult@gmail.com não encontrado no banco de produção');
    }

    console.log('\n🎯 Credenciais para produção:');
    console.log('Email: admin@financas.com');
    console.log('Senha: admin123');

  } catch (error) {
    console.error('❌ Erro ao atualizar banco de produção:', error);
  } finally {
    await prisma.$disconnect();
  }
}

updateProductionPassword();