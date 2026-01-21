import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  try {
    console.log('🔐 RESETANDO SENHA DO ADMIN\n');
    
    const email = 'chorstconsult@gmail.com';
    const newPassword = 'Chorst@2025';
    
    console.log(`📧 Email: ${email}`);
    console.log(`🔑 Nova senha: ${newPassword}\n`);
    
    // Buscar usuário
    console.log('1️⃣  Buscando usuário...');
    const user = await prisma.user.findUnique({
      where: { email },
    });
    
    if (!user) {
      console.log('❌ Usuário não encontrado!');
      return;
    }
    
    console.log('✅ Usuário encontrado');
    
    // Gerar novo hash
    console.log('\n2️⃣  Gerando novo hash de senha...');
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    console.log(`   Hash: ${hashedPassword.substring(0, 30)}...`);
    
    // Atualizar no banco
    console.log('\n3️⃣  Atualizando no banco de dados...');
    const updatedUser = await prisma.user.update({
      where: { email },
      data: { password: hashedPassword },
      select: {
        id: true,
        email: true,
        name: true,
        status: true,
        role: true,
      },
    });
    
    console.log('✅ Senha atualizada com sucesso!');
    
    // Verificar
    console.log('\n4️⃣  Verificando...');
    const isValid = await bcrypt.compare(newPassword, hashedPassword);
    console.log(`   Senha válida: ${isValid ? '✅ SIM' : '❌ NÃO'}`);
    
    console.log('\n✅ SENHA RESETADA COM SUCESSO');
    console.log(`\n📋 Dados do usuário:`);
    console.log(`   Email: ${updatedUser.email}`);
    console.log(`   Nome: ${updatedUser.name}`);
    console.log(`   Status: ${updatedUser.status}`);
    console.log(`   Role: ${updatedUser.role}`);
    
    console.log('\n🎯 Próximos passos:');
    console.log(`   1. Tente fazer login com: ${email}`);
    console.log(`   2. Senha: ${newPassword}`);
    console.log(`   3. Se ainda não funcionar, verifique os logs do NextAuth`);
    
  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
