import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  try {
    console.log('🔍 Testando hash de senha...\n');
    
    const user = await prisma.user.findUnique({
      where: { email: 'chorstconsult@gmail.com' },
      select: {
        id: true,
        email: true,
        password: true,
      },
    });
    
    if (!user) {
      console.log('❌ Usuário não encontrado!');
      return;
    }
    
    console.log(`✅ Usuário encontrado: ${user.email}`);
    console.log(`   Hash armazenado: ${user.password?.substring(0, 20)}...`);
    
    // Testar a senha
    const testPassword = 'Chorst@2025';
    const isPasswordValid = user.password ? await bcrypt.compare(testPassword, user.password) : false;
    
    console.log(`\n🔐 Testando senha: "${testPassword}"`);
    console.log(`   Resultado: ${isPasswordValid ? '✅ VÁLIDA' : '❌ INVÁLIDA'}`);
    
    if (!isPasswordValid) {
      console.log('\n⚠️  A senha não corresponde ao hash armazenado.');
      console.log('   Vamos gerar um novo hash para a senha correta...\n');
      
      const newHash = await bcrypt.hash(testPassword, 10);
      console.log(`   Novo hash: ${newHash}`);
      
      // Atualizar no banco
      await prisma.user.update({
        where: { email: 'chorstconsult@gmail.com' },
        data: { password: newHash },
      });
      
      console.log('\n✅ Senha atualizada no banco de dados!');
    }
    
  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
