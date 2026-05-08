const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function testAuth() {
  try {
    console.log('🔍 Testando autenticação...');
    
    // Buscar usuário
    const user = await prisma.user.findUnique({
      where: { email: 'chorstconsult@gmail.com' }
    });
    
    if (!user) {
      console.log('❌ Usuário não encontrado');
      return;
    }
    
    console.log('✅ Usuário encontrado:', {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      status: user.status,
      hasPassword: !!user.password
    });
    
    if (!user.password) {
      console.log('❌ Usuário não tem senha');
      return;
    }
    
    // Testar senha
    const plainPassword = 'Chorst@2025';
    const isValid = await bcrypt.compare(plainPassword, user.password);
    
    console.log('🔐 Teste de senha "Chorst@2025":', isValid ? '✅ VÁLIDA' : '❌ INVÁLIDA');
    
    if (!isValid) {
      console.log('🔧 Atualizando senha...');
      const newHash = await bcrypt.hash(plainPassword, 12);
      
      await prisma.user.update({
        where: { email: 'chorstconsult@gmail.com' },
        data: { password: newHash }
      });
      
      console.log('✅ Senha atualizada com sucesso!');
    }
    
  } catch (error) {
    console.error('❌ Erro:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

testAuth();