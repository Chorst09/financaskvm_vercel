import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function simulateLogin(email: string, password: string) {
  try {
    console.log(`\n🔐 SIMULANDO LOGIN\n`);
    console.log(`📧 Email: ${email}`);
    console.log(`🔑 Senha: ${password}\n`);
    
    // 1. Buscar usuário
    console.log('1️⃣  Buscando usuário...');
    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        name: true,
        password: true,
        status: true,
        role: true,
        licenseStatus: true,
      },
    });
    
    if (!user) {
      console.log('   ❌ Usuário não encontrado');
      return false;
    }
    console.log('   ✅ Usuário encontrado');
    
    // 2. Verificar status
    console.log('\n2️⃣  Verificando status...');
    if (user.status === 'pending') {
      console.log('   ❌ Usuário aguardando aprovação');
      return false;
    }
    if (user.status === 'suspended') {
      console.log('   ❌ Usuário suspenso');
      return false;
    }
    console.log(`   ✅ Status: ${user.status}`);
    
    // 3. Verificar senha
    console.log('\n3️⃣  Verificando senha...');
    if (!user.password) {
      console.log('   ❌ Usuário não tem senha');
      return false;
    }
    
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      console.log('   ❌ Senha inválida');
      return false;
    }
    console.log('   ✅ Senha válida');
    
    // 4. Verificar licença
    console.log('\n4️⃣  Verificando licença...');
    console.log(`   Licença: ${user.licenseStatus}`);
    
    if (user.licenseStatus === 'expired') {
      console.log('   ⚠️  Licença expirada - usuário será redirecionado para renovação');
    } else if (user.licenseStatus === 'trial') {
      console.log('   ℹ️  Usuário em período de trial');
    } else if (user.licenseStatus === 'active') {
      console.log('   ✅ Licença ativa');
    }
    
    // 5. Resultado final
    console.log('\n✅ LOGIN SIMULADO COM SUCESSO');
    console.log(`   ID: ${user.id}`);
    console.log(`   Email: ${user.email}`);
    console.log(`   Nome: ${user.name}`);
    console.log(`   Role: ${user.role}`);
    console.log(`   Status: ${user.status}`);
    console.log(`   Licença: ${user.licenseStatus}`);
    
    return true;
    
  } catch (error) {
    console.error('❌ Erro:', error);
    return false;
  }
}

async function main() {
  try {
    // Testar login com credenciais corretas
    const success = await simulateLogin('chorstconsult@gmail.com', 'Chorst@2025');
    
    if (!success) {
      console.log('\n❌ LOGIN FALHOU');
      console.log('Possíveis causas:');
      console.log('1. Usuário não encontrado');
      console.log('2. Usuário aguardando aprovação');
      console.log('3. Usuário suspenso');
      console.log('4. Senha inválida');
      console.log('5. Licença expirada');
    }
    
  } finally {
    await prisma.$disconnect();
  }
}

main();
