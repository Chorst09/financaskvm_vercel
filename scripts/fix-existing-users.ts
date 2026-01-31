import { config } from 'dotenv';
import { resolve } from 'path';

// Carregar variáveis de ambiente
config({ path: resolve(process.cwd(), '.env.local') });

import { prisma } from '../src/lib/prisma';

async function fixExistingUsers() {
  try {
    console.log('🔍 Verificando usuários existentes...');
    
    // Buscar todos os usuários
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        status: true,
        licenseStatus: true,
        trialEndsAt: true,
        createdAt: true
      },
      orderBy: { createdAt: 'desc' }
    });
    
    console.log(`\n📋 Total de usuários encontrados: ${users.length}`);
    
    if (users.length === 0) {
      console.log('❌ Nenhum usuário encontrado no banco de dados!');
      return;
    }
    
    console.log('\n👥 Lista de usuários:');
    users.forEach((user, index) => {
      console.log(`${index + 1}. ${user.name || 'Sem nome'} (${user.email})`);
      console.log(`   - ID: ${user.id}`);
      console.log(`   - Status: ${user.status}`);
      console.log(`   - Licença: ${user.licenseStatus}`);
      console.log(`   - Trial até: ${user.trialEndsAt ? user.trialEndsAt.toISOString() : 'N/A'}`);
      console.log(`   - Criado em: ${user.createdAt.toISOString()}`);
      console.log('');
    });
    
    // Verificar quantos usuários estão com status pending
    const pendingUsers = users.filter(user => user.status === 'pending');
    
    if (pendingUsers.length > 0) {
      console.log(`⚠️  ${pendingUsers.length} usuários com status 'pending' encontrados!`);
      console.log('💡 Estes usuários não conseguem fazer login.');
      console.log('\n🔧 Corrigindo status dos usuários...');
      
      for (const user of pendingUsers) {
        try {
          // Configurar trial de 7 dias se não tiver
          const trialEndsAt = user.trialEndsAt || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
          
          const updatedUser = await prisma.user.update({
            where: { id: user.id },
            data: {
              status: 'active',
              licenseStatus: 'trial',
              trialEndsAt: trialEndsAt
            }
          });
          
          console.log(`✅ Usuário corrigido: ${user.email} (${user.id})`);
        } catch (error) {
          console.error(`❌ Erro ao corrigir usuário ${user.email}:`, error);
        }
      }
      
      console.log('\n🎉 Correção concluída!');
    } else {
      console.log('✅ Todos os usuários já estão com status ativo.');
    }
    
    // Verificar usuários sem trial configurado
    const usersWithoutTrial = users.filter(user => !user.trialEndsAt);
    
    if (usersWithoutTrial.length > 0) {
      console.log(`\n⚠️  ${usersWithoutTrial.length} usuários sem trial configurado!`);
      console.log('🔧 Configurando trial de 7 dias...');
      
      for (const user of usersWithoutTrial) {
        try {
          const trialEndsAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
          
          await prisma.user.update({
            where: { id: user.id },
            data: {
              trialEndsAt: trialEndsAt,
              licenseStatus: 'trial'
            }
          });
          
          console.log(`✅ Trial configurado para: ${user.email}`);
        } catch (error) {
          console.error(`❌ Erro ao configurar trial para ${user.email}:`, error);
        }
      }
    }
    
    console.log('\n✅ Verificação e correção concluídas!');
    console.log('🚀 Agora todos os usuários devem conseguir fazer login.');
    
  } catch (error) {
    console.error('❌ Erro ao verificar usuários:', error);
  } finally {
    await prisma.$disconnect();
  }
}

fixExistingUsers();