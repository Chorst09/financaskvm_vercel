#!/usr/bin/env node
/**
 * Script para restaurar backup do D1 no PostgreSQL
 */

const { PrismaClient } = require('@prisma/client');
const fs = require('fs');

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DATABASE_URL || 'postgresql://Chorst:Double@@2026@localhost:5432/financaszen'
    }
  }
});

async function restoreTable(tableName, data) {
  if (data.length === 0) {
    console.log(`  ⊘ ${tableName}: sem dados para restaurar`);
    return 0;
  }

  console.log(`  Restaurando ${tableName}...`);
  
  try {
    // Mapear nome da tabela para o modelo Prisma
    const modelMap = {
      'users': 'user',
      'categories': 'category',
      'bank_accounts': 'bankAccount',
      'credit_cards': 'creditCard',
      'transactions': 'transaction',
      'forecast_items': 'forecastItem',
      'investments': 'investment',
      'vehicles': 'vehicle',
      'vehicle_expenses': 'vehicleExpense',
      'scheduled_maintenances': 'scheduledMaintenance',
      'travels': 'travel',
      'simulated_routes': 'simulatedRoute',
      'renovations': 'renovation',
      'renovation_expenses': 'renovationExpense',
      'materials': 'material',
      'suppliers': 'supplier',
      'financial_goals': 'financialGoal',
      'financial_goal_contributions': 'financialGoalContribution',
      'financial_plans': 'financialPlan',
      'financial_plan_budgets': 'financialPlanBudget',
      'family_financial_plannings': 'familyFinancialPlanning',
      'cash_flow_projections': 'cashFlowProjection',
      'families': 'family',
      'family_members': 'familyMember',
      'family_invitations': 'familyInvitation',
      'shared_accesses': 'sharedAccess',
      'licenses': 'license',
      'license_plans': 'licensePlan',
      'app_settings': 'appSettings'
    };

    const modelName = modelMap[tableName];
    if (!modelName || !prisma[modelName]) {
      console.log(`  ⚠ Modelo ${modelName} não encontrado, pulando...`);
      return 0;
    }

    let count = 0;
    for (const record of data) {
      try {
        // Converter campos de data e tipos
        const processedRecord = { ...record };
        Object.keys(processedRecord).forEach(key => {
          const value = processedRecord[key];
          
          // Converter strings de data para Date objects
          if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(value)) {
            processedRecord[key] = new Date(value);
          }
          
          // Converter null strings para null
          if (value === 'null' || value === '') {
            processedRecord[key] = null;
          }
          
          // Converter Integer (0/1) para Boolean
          if (key === 'isFixed' || key === 'isPaid' || key === 'isRecurring') {
            if (value === 0 || value === '0') processedRecord[key] = false;
            else if (value === 1 || value === '1') processedRecord[key] = true;
          }
          
          // Converter String JSON para Array
          if (key === 'objectives' && typeof value === 'string') {
            try {
              processedRecord[key] = JSON.parse(value);
            } catch (e) {
              processedRecord[key] = [];
            }
          }
        });

        await prisma[modelName].upsert({
          where: { id: record.id },
          update: processedRecord,
          create: processedRecord
        });
        count++;
      } catch (error) {
        console.error(`    ✗ Erro ao inserir registro ${record.id}:`, error.message);
      }
    }

    console.log(`    ✓ ${count}/${data.length} registros restaurados`);
    return count;
  } catch (error) {
    console.error(`  ✗ Erro ao restaurar ${tableName}:`, error.message);
    return 0;
  }
}

async function main() {
  const backupFile = process.argv[2];
  
  if (!backupFile) {
    console.error('Uso: node restore-postgres.js <arquivo-backup.json>');
    process.exit(1);
  }

  if (!fs.existsSync(backupFile)) {
    console.error(`Arquivo não encontrado: ${backupFile}`);
    process.exit(1);
  }

  console.log('═══════════════════════════════════════════════════');
  console.log('  RESTAURAR BACKUP NO POSTGRESQL');
  console.log('═══════════════════════════════════════════════════\n');

  const backup = JSON.parse(fs.readFileSync(backupFile, 'utf8'));
  
  console.log(`Backup de: ${backup.timestamp}`);
  console.log(`Total de tabelas: ${backup.tables.length}\n`);

  let totalRestored = 0;

  // Ordem de restauração (respeitando foreign keys)
  const orderedTables = [
    'users',
    'categories',
    'bank_accounts',
    'credit_cards',
    'license_plans',
    'licenses',
    'families',
    'family_members',
    'family_invitations',
    'shared_accesses',
    'transactions',
    'forecast_items',
    'investments',
    'vehicles',
    'vehicle_expenses',
    'scheduled_maintenances',
    'travels',
    'simulated_routes',
    'renovations',
    'renovation_expenses',
    'materials',
    'suppliers',
    'financial_goals',
    'financial_goal_contributions',
    'financial_plans',
    'financial_plan_budgets',
    'family_financial_plannings',
    'cash_flow_projections',
    'app_settings'
  ];

  for (const tableName of orderedTables) {
    const tableData = backup.tables.find(t => t.table === tableName);
    if (tableData) {
      const count = await restoreTable(tableName, tableData.data);
      totalRestored += count;
    }
  }

  console.log('\n═══════════════════════════════════════════════════');
  console.log(`✅ Restauração concluída!`);
  console.log(`   Total de registros restaurados: ${totalRestored}`);
  console.log('═══════════════════════════════════════════════════\n');

  await prisma.$disconnect();
}

main().catch(async (error) => {
  console.error('Erro fatal:', error);
  await prisma.$disconnect();
  process.exit(1);
});
