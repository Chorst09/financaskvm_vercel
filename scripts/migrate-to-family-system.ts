#!/usr/bin/env ts-node

/**
 * Script para migrar dados existentes para o sistema de famílias
 * 
 * Este script:
 * 1. Aplica a migration do Prisma
 * 2. Verifica se todos os usuários têm uma família
 * 3. Cria famílias para usuários que não têm
 * 4. Valida a integridade dos dados
 */

import { prisma } from '../src/lib/prisma.js';
import { createDefaultFamily } from '../src/lib/family-helper.js';

async function main() {
  console.log('🚀 Iniciando migração para sistema de famílias...\n');

  try {
    // 1. Verificar usuários sem família
    console.log('📊 Verificando usuários...');
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true
      }
    });

    console.log(`   Encontrados ${users.length} usuários\n`);

    // 2. Para cada usuário, verificar se tem família
    let usersWithoutFamily = 0;
    let familiesCreated = 0;

    for (const user of users) {
      const membership = await prisma.familyMember.findFirst({
        where: { userId: user.id }
      });

      if (!membership) {
        console.log(`❌ Usuário ${user.email} não tem família`);
        console.log(`   Criando família padrão...`);
        
        try {
          await createDefaultFamily(user.id, user.name || undefined);
          familiesCreated++;
          console.log(`   ✅ Família criada com sucesso\n`);
        } catch (error) {
          console.error(`   ❌ Erro ao criar família:`, error);
          usersWithoutFamily++;
        }
      } else {
        console.log(`✅ Usuário ${user.email} já tem família`);
      }
    }

    // 3. Verificar integridade dos dados
    console.log('\n📊 Verificando integridade dos dados...\n');

    // Contar registros sem familyId
    const tables = [
      'bankAccount',
      'creditCard',
      'category',
      'transaction',
      'financialGoal',
      'investment',
      'vehicle',
      'renovation',
      'travel',
      'forecastItem',
      'vehicleExpense',
      'scheduledMaintenance',
      'supplier',
      'material',
      'simulatedRoute',
      'renovationExpense'
    ];

    let hasIssues = false;

    for (const table of tables) {
      try {
        const count = await (prisma as any)[table].count({
          where: { familyId: null }
        });

        if (count > 0) {
          console.log(`⚠️  ${table}: ${count} registros sem familyId`);
          hasIssues = true;
        } else {
          console.log(`✅ ${table}: Todos os registros têm familyId`);
        }
      } catch (error) {
        console.log(`⚠️  ${table}: Erro ao verificar (pode não ter coluna familyId ainda)`);
      }
    }

    // 4. Resumo
    console.log('\n' + '='.repeat(60));
    console.log('📊 RESUMO DA MIGRAÇÃO');
    console.log('='.repeat(60));
    console.log(`Total de usuários: ${users.length}`);
    console.log(`Famílias criadas: ${familiesCreated}`);
    console.log(`Usuários sem família: ${usersWithoutFamily}`);
    console.log(`Problemas de integridade: ${hasIssues ? 'SIM' : 'NÃO'}`);
    console.log('='.repeat(60));

    if (hasIssues) {
      console.log('\n⚠️  ATENÇÃO: Existem registros sem familyId!');
      console.log('   Execute a migration do Prisma para corrigir:');
      console.log('   npx prisma migrate deploy');
    } else if (usersWithoutFamily === 0 && familiesCreated > 0) {
      console.log('\n✅ Migração concluída com sucesso!');
    } else if (usersWithoutFamily > 0) {
      console.log('\n⚠️  Alguns usuários ainda não têm família.');
      console.log('   Verifique os erros acima.');
    } else {
      console.log('\n✅ Todos os usuários já têm família!');
    }

  } catch (error) {
    console.error('\n❌ Erro durante a migração:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
