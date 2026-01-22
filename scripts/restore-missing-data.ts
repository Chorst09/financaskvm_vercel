#!/usr/bin/env npx tsx

/**
 * Script para restaurar dados que estão faltando (metas financeiras e reformas)
 */

import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';

const prisma = new PrismaClient();
const USER_EMAIL = 'chorstconsult@gmail.com';

async function restoreMissingData() {
  console.log('🔧 Restaurando dados faltantes...\n');

  try {
    // Buscar usuário
    const user = await prisma.user.findUnique({
      where: { email: USER_EMAIL }
    });

    if (!user) {
      throw new Error(`Usuário ${USER_EMAIL} não encontrado`);
    }

    console.log(`👤 Usuário: ${user.name} (${user.email})`);

    // Ler backup
    const backupPath = 'Backup/financas-zen-backup-2026-01-20.json';
    const backupData = JSON.parse(fs.readFileSync(backupPath, 'utf8'));

    console.log(`📁 Backup carregado`);

    let totalRestored = 0;

    // 1. Restaurar Metas Financeiras
    const financialGoals = backupData.financialGoals || [];
    console.log(`\n🎯 Restaurando ${financialGoals.length} metas financeiras...`);

    for (const goal of financialGoals) {
      try {
        await prisma.financialGoal.create({
          data: {
            userId: user.id,
            name: goal.name || 'Meta importada',
            description: goal.description || null,
            targetAmount: parseFloat(goal.targetAmount) || 0,
            currentAmount: parseFloat(goal.currentAmount) || 0,
            targetDate: goal.targetDate ? new Date(goal.targetDate) : null,
            category: goal.category || 'other',
            priority: goal.priority || 'medium',
            status: goal.status || 'active',
            createdAt: goal.createdAt ? new Date(goal.createdAt) : new Date(),
            updatedAt: goal.updatedAt ? new Date(goal.updatedAt) : new Date()
          }
        });
        totalRestored++;
        console.log(`   ✅ Meta: ${goal.name}`);
      } catch (error) {
        console.error(`   ❌ Erro ao restaurar meta: ${error}`);
      }
    }

    // 2. Restaurar Reformas
    const renovations = backupData.renovations || [];
    console.log(`\n🏠 Restaurando ${renovations.length} reformas...`);

    for (const renovation of renovations) {
      try {
        await prisma.renovation.create({
          data: {
            userId: user.id,
            name: renovation.name || 'Reforma importada',
            description: renovation.description || null,
            budget: parseFloat(renovation.budget) || 0,
            spent: parseFloat(renovation.spent) || 0,
            startDate: renovation.startDate ? new Date(renovation.startDate) : null,
            endDate: renovation.endDate ? new Date(renovation.endDate) : null,
            status: renovation.status || 'planning',
            createdAt: renovation.createdAt ? new Date(renovation.createdAt) : new Date(),
            updatedAt: renovation.updatedAt ? new Date(renovation.updatedAt) : new Date()
          }
        });
        totalRestored++;
        console.log(`   ✅ Reforma: ${renovation.name}`);
      } catch (error) {
        console.error(`   ❌ Erro ao restaurar reforma: ${error}`);
      }
    }

    console.log(`\n✅ RESTAURAÇÃO CONCLUÍDA:`);
    console.log(`   📊 Itens restaurados: ${totalRestored}`);
    console.log(`   🎯 Metas financeiras: ${financialGoals.length}`);
    console.log(`   🏠 Reformas: ${renovations.length}`);
    console.log(`   👤 Usuário: ${user.email}`);

    return { totalRestored, financialGoals: financialGoals.length, renovations: renovations.length };

  } catch (error) {
    console.error('❌ Erro na restauração:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Executar se chamado diretamente
if (require.main === module) {
  restoreMissingData()
    .then(({ totalRestored, financialGoals, renovations }) => {
      console.log(`\n🎉 Sucesso! ${totalRestored} itens restaurados (${financialGoals} metas + ${renovations} reformas)`);
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n💥 Falha na restauração:', error.message);
      process.exit(1);
    });
}

export { restoreMissingData };