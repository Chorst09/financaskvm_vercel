#!/usr/bin/env tsx

/**
 * Script para identificar e corrigir usuários sem família associada
 * 
 * Este script:
 * 1. Identifica usuários que não possuem FamilyMember
 * 2. Cria família padrão para esses usuários
 * 3. Corrige o problema de "família não associada"
 */

import { PrismaClient } from '@prisma/client';
import { createDefaultFamily } from '../src/lib/family-helper';

const prisma = new PrismaClient();

async function main() {
  console.log('🔍 Iniciando verificação de usuários sem família...\n');

  try {
    // 1. Buscar todos os usuários
    const allUsers = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        status: true,
        createdAt: true
      },
      orderBy: { createdAt: 'desc' }
    });

    console.log(`📊 Total de usuários encontrados: ${allUsers.length}\n`);

    // 2. Buscar usuários que NÃO têm família
    const usersWithoutFamily = [];
    
    for (const user of allUsers) {
      const familyMember = await prisma.familyMember.findFirst({
        where: { userId: user.id },
        select: { familyId: true, role: true }
      });

      if (!familyMember) {
        usersWithoutFamily.push(user);
      }
    }

    console.log(`❌ Usuários SEM família: ${usersWithoutFamily.length}`);
    
    if (usersWithoutFamily.length === 0) {
      console.log('✅ Todos os usuários possuem família associada!');
      return;
    }

    console.log('\n📋 Lista de usuários sem família:');
    usersWithoutFamily.forEach((user, index) => {
      console.log(`  ${index + 1}. ${user.name || 'Sem nome'} (${user.email}) - Status: ${user.status}`);
    });

    // 3. Perguntar se deve corrigir
    console.log('\n🔧 Deseja criar famílias para estes usuários? (y/N)');
    
    // Para automação, assumir 'y' se não for interativo
    const shouldFix = process.argv.includes('--auto') || process.argv.includes('--fix');
    
    if (!shouldFix) {
      console.log('ℹ️ Para corrigir automaticamente, execute: npm run fix-users-family -- --fix');
      return;
    }

    console.log('\n🚀 Iniciando correção...\n');

    // 4. Criar famílias para usuários sem família
    let successCount = 0;
    let errorCount = 0;

    for (const user of usersWithoutFamily) {
      try {
        console.log(`🔄 Criando família para: ${user.name || 'Sem nome'} (${user.email})`);
        
        const family = await createDefaultFamily(user.id, user.name || undefined);
        
        console.log(`  ✅ Família criada: ${family.name} (ID: ${family.id})`);
        successCount++;
        
      } catch (error) {
        console.error(`  ❌ Erro ao criar família para ${user.email}:`, error);
        errorCount++;
      }
    }

    console.log('\n📊 Resultado da correção:');
    console.log(`  ✅ Sucessos: ${successCount}`);
    console.log(`  ❌ Erros: ${errorCount}`);
    console.log(`  📈 Total processado: ${usersWithoutFamily.length}`);

    // 5. Verificação final
    console.log('\n🔍 Verificação final...');
    
    const remainingUsersWithoutFamily = [];
    
    for (const user of allUsers) {
      const familyMember = await prisma.familyMember.findFirst({
        where: { userId: user.id },
        select: { familyId: true, role: true }
      });

      if (!familyMember) {
        remainingUsersWithoutFamily.push(user);
      }
    }

    if (remainingUsersWithoutFamily.length === 0) {
      console.log('🎉 Todos os usuários agora possuem família associada!');
    } else {
      console.log(`⚠️ Ainda restam ${remainingUsersWithoutFamily.length} usuários sem família`);
      remainingUsersWithoutFamily.forEach(user => {
        console.log(`  - ${user.name || 'Sem nome'} (${user.email})`);
      });
    }

  } catch (error) {
    console.error('❌ Erro durante a execução:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// Executar apenas se chamado diretamente
if (require.main === module) {
  main().catch((error) => {
    console.error('❌ Erro fatal:', error);
    process.exit(1);
  });
}

export { main as fixUsersWithoutFamily };