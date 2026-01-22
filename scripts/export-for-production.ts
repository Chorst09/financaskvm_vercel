#!/usr/bin/env npx tsx

/**
 * Script para exportar dados do banco local em formato compatível
 * para importação no domínio de produção www.financaszen.com.br
 */

import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';

const prisma = new PrismaClient();
const USER_EMAIL = 'chorstconsult@gmail.com';

async function exportForProduction() {
  console.log('🔍 Exportando dados para sincronização com produção...\n');

  try {
    // Buscar usuário
    const user = await prisma.user.findUnique({
      where: { email: USER_EMAIL }
    });

    if (!user) {
      throw new Error(`Usuário ${USER_EMAIL} não encontrado`);
    }

    console.log(`👤 Usuário: ${user.name} (${user.email})`);

    // Coletar todos os dados
    const [
      vehicles,
      vehicleExpenses,
      forecastItems,
      financialGoals,
      renovations,
      bankAccounts,
      creditCards,
      transactions,
      categories
    ] = await Promise.all([
      prisma.vehicle.findMany({ 
        where: { userId: user.id },
        orderBy: { createdAt: 'asc' }
      }),
      prisma.vehicleExpense.findMany({ 
        where: { userId: user.id },
        orderBy: { createdAt: 'asc' }
      }),
      prisma.forecastItem.findMany({ 
        where: { userId: user.id },
        orderBy: { createdAt: 'asc' }
      }),
      prisma.financialGoal.findMany({ 
        where: { userId: user.id },
        orderBy: { createdAt: 'asc' }
      }),
      prisma.renovation.findMany({ 
        where: { userId: user.id },
        orderBy: { createdAt: 'asc' }
      }),
      prisma.bankAccount.findMany({ 
        where: { userId: user.id },
        orderBy: { createdAt: 'asc' }
      }),
      prisma.creditCard.findMany({ 
        where: { userId: user.id },
        orderBy: { createdAt: 'asc' }
      }),
      prisma.transaction.findMany({ 
        where: { userId: user.id },
        orderBy: { createdAt: 'asc' }
      }),
      prisma.category.findMany({ 
        where: { userId: user.id },
        orderBy: { createdAt: 'asc' }
      })
    ]);

    // Preparar dados no formato de backup compatível
    const exportData = {
      // Metadados
      exportDate: new Date().toISOString(),
      exportSource: 'local-database',
      targetDomain: 'www.financaszen.com.br',
      userEmail: USER_EMAIL,
      
      // Dados do usuário (sem IDs para evitar conflitos)
      user: {
        email: user.email,
        name: user.name,
        role: user.role || 'user',
        status: user.status || 'active',
        licenseStatus: user.licenseStatus || 'active'
      },

      // Dados principais (removendo IDs e userId para reimportação)
      vehicles: vehicles.map(v => ({
        name: v.name,
        brand: v.brand,
        model: v.model,
        year: v.year,
        plate: v.plate,
        color: v.color,
        fuelType: v.fuelType,
        createdAt: v.createdAt,
        updatedAt: v.updatedAt
      })),

      vehicleExpenses: vehicleExpenses.map(ve => ({
        vehicleName: vehicles.find(v => v.id === ve.vehicleId)?.name || 'Veículo',
        type: ve.type,
        description: ve.description,
        amount: ve.amount,
        date: ve.date,
        mileage: ve.mileage,
        location: ve.location,
        createdAt: ve.createdAt,
        updatedAt: ve.updatedAt
      })),

      forecastItems: forecastItems.map(fi => ({
        description: fi.description,
        amount: fi.amount,
        type: fi.type,
        category: fi.category,
        dueDate: fi.dueDate,
        isRecurring: fi.isRecurring,
        recurrenceType: fi.recurrenceType,
        recurrenceInterval: fi.recurrenceInterval,
        recurrenceEnd: fi.recurrenceEnd,
        status: fi.status,
        createdAt: fi.createdAt,
        updatedAt: fi.updatedAt
      })),

      financialGoals: financialGoals.map(fg => ({
        name: fg.name,
        description: fg.description,
        targetAmount: fg.targetAmount,
        currentAmount: fg.currentAmount,
        targetDate: fg.targetDate,
        category: fg.category,
        priority: fg.priority,
        status: fg.status,
        createdAt: fg.createdAt,
        updatedAt: fg.updatedAt
      })),

      renovations: renovations.map(r => ({
        name: r.name,
        description: r.description,
        budget: r.budget,
        spent: r.spent,
        startDate: r.startDate,
        endDate: r.endDate,
        status: r.status,
        createdAt: r.createdAt,
        updatedAt: r.updatedAt
      })),

      bankAccounts: bankAccounts.map(ba => ({
        name: ba.name,
        bank: ba.bank,
        accountType: ba.accountType,
        balance: ba.balance,
        currency: ba.currency,
        isActive: ba.isActive,
        createdAt: ba.createdAt,
        updatedAt: ba.updatedAt
      })),

      creditCards: creditCards.map(cc => ({
        name: cc.name,
        bank: cc.bank,
        limit: cc.limit,
        currentBalance: cc.currentBalance,
        dueDay: cc.dueDay,
        closingDay: cc.closingDay,
        isActive: cc.isActive,
        createdAt: cc.createdAt,
        updatedAt: cc.updatedAt
      })),

      transactions: transactions.map(t => ({
        description: t.description,
        amount: t.amount,
        type: t.type,
        category: t.category,
        date: t.date,
        accountName: bankAccounts.find(ba => ba.id === t.bankAccountId)?.name || 'Conta',
        creditCardName: creditCards.find(cc => cc.id === t.creditCardId)?.name,
        status: t.status,
        createdAt: t.createdAt,
        updatedAt: t.updatedAt
      })),

      categories: categories.map(c => ({
        name: c.name,
        type: c.type,
        color: c.color,
        icon: c.icon,
        isActive: c.isActive,
        createdAt: c.createdAt,
        updatedAt: c.updatedAt
      }))
    };

    // Calcular estatísticas
    const stats = {
      vehicles: vehicles.length,
      vehicleExpenses: vehicleExpenses.length,
      forecastItems: forecastItems.length,
      financialGoals: financialGoals.length,
      renovations: renovations.length,
      bankAccounts: bankAccounts.length,
      creditCards: creditCards.length,
      transactions: transactions.length,
      categories: categories.length,
      total: vehicles.length + vehicleExpenses.length + forecastItems.length + 
             financialGoals.length + renovations.length + bankAccounts.length + 
             creditCards.length + transactions.length + categories.length
    };

    console.log('\n📊 Dados coletados:');
    console.log(`  🚗 Veículos: ${stats.vehicles}`);
    console.log(`  ⛽ Despesas de veículos: ${stats.vehicleExpenses}`);
    console.log(`  📊 Previsões: ${stats.forecastItems}`);
    console.log(`  🎯 Metas financeiras: ${stats.financialGoals}`);
    console.log(`  🏠 Reformas: ${stats.renovations}`);
    console.log(`  🏦 Contas bancárias: ${stats.bankAccounts}`);
    console.log(`  💳 Cartões de crédito: ${stats.creditCards}`);
    console.log(`  💰 Transações: ${stats.transactions}`);
    console.log(`  🏷️ Categorias: ${stats.categories}`);
    console.log(`  📊 Total: ${stats.total} itens`);

    // Salvar arquivo de exportação
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const fileName = `export-production-${timestamp}.json`;
    const filePath = path.join(process.cwd(), 'public', 'Backup', fileName);

    // Garantir que o diretório existe
    const backupDir = path.dirname(filePath);
    if (!fs.existsSync(backupDir)) {
      fs.mkdirSync(backupDir, { recursive: true });
    }

    fs.writeFileSync(filePath, JSON.stringify(exportData, null, 2));

    console.log(`\n💾 Arquivo de exportação salvo em:`);
    console.log(`   ${filePath}`);

    console.log(`\n🌐 PRÓXIMOS PASSOS PARA SINCRONIZAÇÃO:`);
    console.log(`1. Acesse: https://www.financaszen.com.br`);
    console.log(`2. Faça login com: ${USER_EMAIL}`);
    console.log(`3. Vá em Configurações → Backup Local → Importar Dados`);
    console.log(`4. Selecione o arquivo: ${fileName}`);
    console.log(`5. Confirme a importação`);

    console.log(`\n📋 INFORMAÇÕES IMPORTANTES:`);
    console.log(`• O arquivo contém ${stats.total} itens para importação`);
    console.log(`• Os dados serão importados para o usuário: ${USER_EMAIL}`);
    console.log(`• Faça backup dos dados atuais antes de importar`);
    console.log(`• A importação substituirá os dados existentes`);

    return { filePath, stats, exportData };

  } catch (error) {
    console.error('❌ Erro na exportação:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Executar se chamado diretamente
if (require.main === module) {
  exportForProduction()
    .then(() => {
      console.log('\n✅ Exportação concluída com sucesso!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n❌ Erro na exportação:', error);
      process.exit(1);
    });
}

export { exportForProduction };