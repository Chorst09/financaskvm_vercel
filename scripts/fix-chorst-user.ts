import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function fixChorstUser() {
  try {
    const email = 'chorstconsult@gmail.com';
    const password = 'Chorst@2025';
    
    console.log('🔍 Verificando usuário:', email);
    
    // Verificar se usuário existe
    let user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        status: true,
        password: true
      }
    });
    
    if (!user) {
      console.log('❌ Usuário não encontrado. Criando...');
      
      // Hash da senha
      const hashedPassword = await bcrypt.hash(password, 12);
      
      // Criar usuário
      user = await prisma.user.create({
        data: {
          email,
          name: 'Carlos Horst',
          password: hashedPassword,
          role: 'admin',
          status: 'active'
        }
      });
      
      console.log('✅ Usuário criado com sucesso!');
    } else {
      console.log('✅ Usuário encontrado. Atualizando senha...');
      
      // Hash da nova senha
      const hashedPassword = await bcrypt.hash(password, 12);
      
      // Atualizar senha
      user = await prisma.user.update({
        where: { email },
        data: {
          password: hashedPassword,
          status: 'active',
          role: 'admin'
        }
      });
      
      console.log('✅ Senha atualizada com sucesso!');
    }
    
    console.log('');
    console.log('👤 Dados do usuário:');
    console.log(`   Email: ${user.email}`);
    console.log(`   Nome: ${user.name}`);
    console.log(`   ID: ${user.id}`);
    console.log(`   Role: ${user.role}`);
    console.log(`   Status: ${user.status}`);
    console.log('');
    
    // Testar a senha
    console.log('🔐 Testando senha...');
    const isPasswordValid = await bcrypt.compare(password, user.password);
    
    if (isPasswordValid) {
      console.log('✅ Senha válida!');
    } else {
      console.log('❌ Senha inválida!');
    }
    
    console.log('');
    console.log('🎯 CREDENCIAIS PARA LOGIN:');
    console.log(`   Email: ${email}`);
    console.log(`   Senha: ${password}`);
    console.log('');
    console.log('📝 PRÓXIMOS PASSOS:');
    console.log('   1. Limpe os cookies do navegador');
    console.log('   2. Acesse a página de login');
    console.log('   3. Use as credenciais acima');
    console.log('   4. Teste o sistema');
    
  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await prisma.$disconnect();
  }
}

fixChorstUser();