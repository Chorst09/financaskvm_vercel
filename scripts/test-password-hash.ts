import { config } from 'dotenv';
import { resolve } from 'path';

// Carregar variáveis de ambiente
config({ path: resolve(process.cwd(), '.env.local') });

import { prisma } from '../src/lib/prisma';
import bcrypt from 'bcryptjs';

async function testPasswordHash() {
  try {
    console.log('🔍 Testando hash de senhas...');
    
    // Buscar um usuário específico para teste
    const testEmail = 'gabrielchorst2@gmail.com';
    const testPassword = '123456';
    
    const user = await prisma.user.findUnique({
      where: { email: testEmail },
      select: {
        id: true,
        email: true,
        name: true,
        password: true,
        status: true,
        licenseStatus: true
      }
    });
    
    if (!user) {
      console.log(`❌ Usuário ${testEmail} não encontrado!`);
      return;
    }
    
    console.log(`\n👤 Usuário encontrado: ${user.name} (${user.email})`);
    console.log(`   - Status: ${user.status}`);
    console.log(`   - Licença: ${user.licenseStatus}`);
    console.log(`   - Tem senha: ${user.password ? 'Sim' : 'Não'}`);
    
    if (!user.password) {
      console.log('❌ Usuário não tem senha definida!');
      return;
    }
    
    // Testar comparação de senha
    console.log(`\n🔐 Testando senha "${testPassword}"...`);
    
    const passwordMatch = await bcrypt.compare(testPassword, user.password);
    
    if (passwordMatch) {
      console.log('✅ Senha correta! A comparação está funcionando.');
    } else {
      console.log('❌ Senha incorreta! Pode haver problema no hash.');
      
      // Gerar novo hash para comparação
      console.log('\n🔧 Gerando novo hash para comparação...');
      const newHash = await bcrypt.hash(testPassword, 10);
      console.log(`Hash atual: ${user.password}`);
      console.log(`Novo hash:  ${newHash}`);
      
      const newPasswordMatch = await bcrypt.compare(testPassword, newHash);
      console.log(`Novo hash funciona: ${newPasswordMatch ? 'Sim' : 'Não'}`);
      
      // Atualizar senha do usuário
      console.log('\n🔄 Atualizando senha do usuário...');
      await prisma.user.update({
        where: { id: user.id },
        data: { password: newHash }
      });
      console.log('✅ Senha atualizada com sucesso!');
    }
    
    // Testar status do usuário
    console.log('\n🔍 Verificando se usuário pode fazer login...');
    
    if (user.status === 'pending') {
      console.log('❌ Usuário com status "pending" - não pode fazer login');
    } else if (user.status === 'suspended') {
      console.log('❌ Usuário com status "suspended" - não pode fazer login');
    } else if (user.status === 'active') {
      console.log('✅ Usuário com status "active" - pode fazer login');
    } else {
      console.log(`⚠️  Status desconhecido: ${user.status}`);
    }
    
  } catch (error) {
    console.error('❌ Erro ao testar hash:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testPasswordHash();