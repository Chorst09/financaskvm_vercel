import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import * as readline from 'readline';

const prisma = new PrismaClient();

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(query: string): Promise<string> {
  return new Promise(resolve => rl.question(query, resolve));
}

async function resetPassword() {
  try {
    // Solicitar email
    const email = await question('Digite o email do usuário: ');
    
    if (!email || !email.includes('@')) {
      console.error('❌ Email inválido!');
      process.exit(1);
    }

    // Verificar se o usuário existe
    const user = await prisma.user.findUnique({
      where: { email: email.trim() },
    });

    if (!user) {
      console.error(`❌ Usuário com email "${email}" não encontrado!`);
      process.exit(1);
    }

    // Solicitar nova senha
    const newPassword = await question('Digite a nova senha: ');
    
    if (!newPassword || newPassword.length < 6) {
      console.error('❌ A senha deve ter pelo menos 6 caracteres!');
      process.exit(1);
    }

    // Confirmar senha
    const confirmPassword = await question('Confirme a nova senha: ');
    
    if (newPassword !== confirmPassword) {
      console.error('❌ As senhas não coincidem!');
      process.exit(1);
    }

    // Atualizar senha
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    
    await prisma.user.update({
      where: { email: email.trim() },
      data: {
        password: hashedPassword,
      },
    });

    console.log('');
    console.log('✅ Senha resetada com sucesso!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Email:', email);
    console.log('Nome:', user.name);
    console.log('ID:', user.id);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('💡 Você já pode fazer login com a nova senha!');
    console.log('');

  } catch (error) {
    console.error('❌ Erro ao resetar senha:', error);
  } finally {
    rl.close();
    await prisma.$disconnect();
  }
}

resetPassword();
