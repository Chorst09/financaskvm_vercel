import { prisma } from '../src/lib/prisma';
import bcrypt from 'bcryptjs';

async function createNewAdmin() {
  try {
    console.log('\n🔐 Criando novo usuário admin...\n');
    
    const email = 'admin@financaskvm.com';
    const password = 'Admin@2025';
    const name = 'Administrador';
    
    // Verificar se já existe
    const existing = await prisma.user.findUnique({
      where: { email }
    });
    
    if (existing) {
      console.log(`❌ Usuário ${email} já existe`);
      process.exit(1);
    }
    
    // Hash da senha
    const hashedPassword = await bcrypt.hash(password, 12);
    
    // Criar usuário
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        role: 'admin',
        status: 'active',
        licenseStatus: 'active',
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        status: true,
      }
    });
    
    console.log('✅ Novo usuário admin criado com sucesso!\n');
    console.log('📋 Informações do novo admin:');
    console.log(`   Email: ${user.email}`);
    console.log(`   Senha: ${password}`);
    console.log(`   Nome: ${user.name}`);
    console.log(`   Role: ${user.role}`);
    console.log(`   Status: ${user.status}\n`);
    console.log('🔐 Guarde essas credenciais com segurança!\n');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Erro:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

createNewAdmin();
