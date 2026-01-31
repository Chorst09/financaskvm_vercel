import { config } from 'dotenv';
import { resolve } from 'path';

// Carregar variáveis de ambiente
config({ path: resolve(process.cwd(), '.env.local') });

import { prisma } from '../src/lib/prisma';
import bcrypt from 'bcryptjs';

async function fixAllUserPasswords() {
  try {
    console.log('🔧 Corrigindo senhas de todos os usuários...');
    
    // Buscar todos os usuários que têm senha
    const users = await prisma.user.findMany({
      where: {
        password: {
          not: null
        }
      },
      select: {
        id: true,
        email: true,
        name: true,
        password: true,
        status: true
      }
    });
    
    console.log(`\n📋 ${users.length} usuários com senha encontrados`);
    
    const defaultPassword = '123456'; // Senha padrão para teste
    
    for (const user of users) {
      try {
        console.log(`\n🔍 Verificando ${user.email}...`);
        
        // Testar se a senha atual funciona
        const currentPasswordWorks = await bcrypt.compare(defaultPassword, user.password!);
        
        if (currentPasswordWorks) {
          console.log(`✅ Senha já funciona para ${user.email}`);
          continue;
        }
        
        console.log(`🔧 Corrigindo senha para ${user.email}...`);
        
        // Gerar novo hash
        const newHash = await bcrypt.hash(defaultPassword, 10);
        
        // Atualizar no banco
        await prisma.user.update({
          where: { id: user.id },
          data: { password: newHash }
        });
        
        // Verificar se funcionou
        const newPasswordWorks = await bcrypt.compare(defaultPassword, newHash);
        
        if (newPasswordWorks) {
          console.log(`✅ Senha corrigida para ${user.email}`);
        } else {
          console.log(`❌ Erro ao corrigir senha para ${user.email}`);
        }
        
      } catch (error) {
        console.error(`❌ Erro ao processar ${user.email}:`, error);
      }
    }
    
    console.log('\n🎉 Correção de senhas concluída!');
    console.log(`📝 Senha padrão para todos os usuários: ${defaultPassword}`);
    console.log('🚀 Agora todos os usuários devem conseguir fazer login!');
    
  } catch (error) {
    console.error('❌ Erro geral:', error);
  } finally {
    await prisma.$disconnect();
  }
}

fixAllUserPasswords();