import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  try {
    console.log('🔐 DEBUG DE LOGIN\n');
    
    const email = 'chorstconsult@gmail.com';
    const password = 'Chorst@2025';
    
    console.log(`📧 Email: ${email}`);
    console.log(`🔑 Senha: ${password}\n`);
    
    // 1. Buscar usuário
    console.log('1️⃣  Buscando usuário no banco...');
    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        name: true,
        password: true,
        status: true,
        role: true,
      },
    });
    
    if (!user) {
      console.log('❌ Usuário NÃO encontrado!');
      return;
    }
    
    console.log('✅ Usuário encontrado:');
    console.log(`   ID: ${user.id}`);
    console.log(`   Email: ${user.email}`);
    console.log(`   Nome: ${user.name}`);
    console.log(`   Status: ${user.status}`);
    console.log(`   Role: ${user.role}`);
    console.log(`   Tem senha: ${!!user.password}`);
    
    // 2. Verificar status
    console.log('\n2️⃣  Verificando status do usuário...');
    if (user.status === 'pending') {
      console.log('❌ Usuário aguardando aprovação');
      return;
    }
    if (user.status === 'suspended') {
      console.log('❌ Usuário suspenso');
      return;
    }
    console.log(`✅ Status OK: ${user.status}`);
    
    // 3. Verificar senha
    console.log('\n3️⃣  Verificando senha...');
    if (!user.password) {
      console.log('❌ Usuário não tem senha definida!');
      return;
    }
    
    const isPasswordValid = await bcrypt.compare(password, user.password);
    console.log(`   Hash no banco: ${user.password.substring(0, 30)}...`);
    console.log(`   Senha testada: "${password}"`);
    console.log(`   Resultado: ${isPasswordValid ? '✅ VÁLIDA' : '❌ INVÁLIDA'}`);
    
    if (!isPasswordValid) {
      console.log('\n⚠️  Senha não corresponde!');
      console.log('   Gerando novo hash...\n');
      
      const newHash = await bcrypt.hash(password, 10);
      console.log(`   Novo hash: ${newHash}`);
      
      // Atualizar
      await prisma.user.update({
        where: { email },
        data: { password: newHash },
      });
      
      console.log('\n✅ Senha atualizada no banco!');
      console.log('   Tente fazer login novamente.');
      return;
    }
    
    console.log('\n✅ LOGIN DEVE FUNCIONAR!');
    console.log('   Se ainda não funciona, pode ser:');
    console.log('   1. Cache do navegador');
    console.log('   2. Problema com NextAuth');
    console.log('   3. Variáveis de ambiente não carregadas');
    
  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
