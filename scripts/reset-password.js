const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function resetPassword(email, newPassword) {
  try {
    // Verificar se o usuário existe
    const user = await prisma.user.findUnique({
      where: { email }
    });

    if (!user) {
      console.log(`❌ Usuário com email ${email} não encontrado.`);
      return;
    }

    // Criptografar a nova senha
    const hashedPassword = await bcrypt.hash(newPassword, 12);

    // Atualizar a senha no banco
    await prisma.user.update({
      where: { email },
      data: { password: hashedPassword }
    });

    console.log(`✅ Senha resetada com sucesso para o usuário: ${email}`);
    console.log(`🔑 Nova senha: ${newPassword}`);
    
  } catch (error) {
    console.error('❌ Erro ao resetar senha:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Executar o script
const email = process.argv[2];
const newPassword = process.argv[3];

if (!email || !newPassword) {
  console.log('❌ Uso: node reset-password.js <email> <nova-senha>');
  console.log('📝 Exemplo: node reset-password.js chorstconsult@gmail.com minhaNovaSenh@123');
  process.exit(1);
}

resetPassword(email, newPassword);