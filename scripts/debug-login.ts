import { prisma } from '../src/lib/prisma';
import bcrypt from 'bcryptjs';

async function debugLogin() {
  const email = 'chorstconsult@gmail.com';
  const testPassword = 'Admin@123';

  try {
    // Buscar o usuário
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      console.log('❌ Usuário não encontrado!');
      return;
    }

    console.log('👤 Dados do usuário:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📧 Email:', user.email);
    console.log('👤 Nome:', user.name);
    console.log('👑 Role:', user.role);
    console.log('📊 Status:', user.status);
    console.log('🎫 Licença:', user.licenseStatus);
    console.log('🔑 Hash da senha:', user.password?.substring(0, 20) + '...');

    // Testar a senha
    if (user.password) {
      const isValid = await bcrypt.compare(testPassword, user.password);
      console.log('🔐 Senha válida:', isValid ? '✅ SIM' : '❌ NÃO');

      if (!isValid) {
        console.log('🔧 Gerando nova senha...');
        const newHash = await bcrypt.hash(testPassword, 10);
        
        await prisma.user.update({
          where: { email },
          data: { password: newHash }
        });
        
        console.log('✅ Nova senha definida!');
        
        // Testar novamente
        const isValidNow = await bcrypt.compare(testPassword, newHash);
        console.log('🔐 Nova senha válida:', isValidNow ? '✅ SIM' : '❌ NÃO');
      }
    } else {
      console.log('❌ Usuário não tem senha definida!');
    }

    // Verificar bloqueios
    if (user.status === 'pending') {
      console.log('⚠️  PROBLEMA: Status é "pending" - usuário bloqueado!');
      await prisma.user.update({
        where: { email },
        data: { status: 'active' }
      });
      console.log('✅ Status corrigido para "active"');
    }

    if (user.status === 'suspended') {
      console.log('⚠️  PROBLEMA: Status é "suspended" - usuário bloqueado!');
      await prisma.user.update({
        where: { email },
        data: { status: 'active' }
      });
      console.log('✅ Status corrigido para "active"');
    }

  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await prisma.$disconnect();
  }
}

debugLogin();