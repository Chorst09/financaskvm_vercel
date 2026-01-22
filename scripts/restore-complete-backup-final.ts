#!/usr/bin/env npx tsx

/**
 * Script final para restaurar TODOS os dados do backup mais completo
 */

import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';

const prisma = new PrismaClient();
const USER_EMAIL = 'chorstconsult@gmail.com';

async function restoreCompleteBackup() {
  console.log('🔄 RESTAURAÇÃO COMPLETA DO BACKUP FINAL\n');

  try {
    // 1. Garantir que o usuário existe
    let user = await prisma.user.findUnique({
      where: { email: USER_EMAIL }
    });

    if (!user) {
      console.log('👤 Criando usuário...');
      user = await prisma.user.create({
        data: {
          email: USER_EMAIL,
          name: 'Carlos Horst',
          role: 'admin',
          status: 'active',
          licenseStatus: 'active'
        }
      });
      console.log('✅ Usuário criado');
    } else {
      console.log(`👤 Usuário encontrado: ${user.name} (${user.email})`);
    }

    // 2. Usar o backup mais completo
    const backupPath = 'public/Backup/backup-full-2026-01-20T13-39-14.json';
    
    if (!fs.existsSync(backupPath)) {
      throw new Error(`Backup não encontrado: ${backupPath}`);
    }

    console.log(`📁 Carregando backup: ${backupPath}`);
    const backupContent = fs.readFileSync(backupPath, 'utf8');
    const backupData = JSON.parse(backupContent);

    console.log('📊 Dados disponíveis no backup:');
    console.log(`   - Contas bancárias: ${backupData.bankAccounts?.length || 0}`);
    console.log(`   - Cartões de crédito: ${backupData.creditCards?.length || 0}`);
    console.log(`   - Veículos: ${backupData.vehicles?.length || 0}`);
    console.log(`   - Previsões: ${backupData.forecastItems?.length || 0}`);
    console.log(`   - Transações: ${backupData.transactions?.length || 0}`);
    console.log(`   - Despesas de veículos: ${backupData.vehicleExpenses?.length || 0}`);
    console.log(`   - Metas financeiras: ${backupData.financialGoals?.length || 0}`);

    const results = {
      bankAccounts: 0,
      creditCards: 0,
      vehicles: 0,
      forecastItems: 0,
      transactions: 0,
      vehicleExpenses: 0,
      financialGoals: 0,
      categories: 0,
      errors: [] as string[]
    };

    // 3. Limpar dados existentes do usuário (exceto o próprio usuário)
    console.log('\n🧹 Limpando dados existentes...');
    await prisma.vehicleExpense.deleteMany({ where: { userId: user.id } });
    await prisma.forecastItem.deleteMany({ where: { userId: user.id } });
    await prisma.transaction.deleteMany({ where: { userId: user.id } });
    await prisma.vehicle.deleteMany({ where: { userId: user.id } });
    await prisma.creditCard.deleteMany({ where: { userId: user.id } });
    await prisma.bankAccount.deleteMany({ where: { userId: user.id } });
    await prisma.financialGoal.deleteMany({ where: { userId: user.id } });
    await prisma.category.deleteMany({ where: { userId: user.id } });
    console.log('✅ Dados limpos');

    // 4. Importar categorias padrão
    console.log('\n📂 Criando categorias padrão...');
    const defaultCategories = [
      { name: 'Alimentação', type: 'expense', color: '#ef4444' },
      { name: 'Transporte', type: 'expense', color: '#f97316' },
      { name: 'Saúde', type: 'expense', color: '#ec4899' },
      { name: 'Salário', type: 'income', color: '#22c55e' },
      { name: 'Freelance', type: 'income', color: '#10b981' },
      { name: 'Outros', type: 'expense', color: '#6b7280' },
      { name: 'Renda Extra', type: 'income', color: '#8b5cf6' }
    ];

    for (const cat of defaultCategories) {
      await prisma.category.create({
        data: {
          userId: user.id,
          name: cat.name,
          type: cat.type,
          color: cat.color
        }
      });
      results.categories++;
    }
    console.log(`✅ ${results.categories} categorias criadas`);

    // 5. Importar contas bancárias
    if (backupData.bankAccounts && backupData.bankAccounts.length > 0) {
      console.log('\n🏦 Importando contas bancárias...');
      
      for (const account of backupData.bankAccounts) {
        try {
          const accountNumber = account.accountNumber || `IMPORT-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
          
          await prisma.bankAccount.create({
            data: {
              userId: user.id,
              name: account.name,
              accountNumber,
              agency: account.agency || '0000',
              balance: parseFloat(account.balance) || 0,
              accountType: account.accountType === 'checking' ? 'corrente' : 
                          account.accountType === 'savings' ? 'poupança' : 
                          account.accountType || 'corrente',
              accountLimit: parseFloat(account.accountLimit) || 0
            }
          });
          results.bankAccounts++;
        } catch (error) {
          results.errors.push(`Erro ao importar conta ${account.name}: ${error}`);
        }
      }
      console.log(`✅ ${results.bankAccounts} contas bancárias importadas`);
    }

    // 6. Importar cartões de crédito
    if (backupData.creditCards && backupData.creditCards.length > 0) {
      console.log('\n💳 Importando cartões de crédito...');
      
      for (const card of backupData.creditCards) {
        try {
          const cardNumber = card.cardNumber || `****-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;
          
          await prisma.creditCard.create({
            data: {
              userId: user.id,
              name: card.name,
              cardNumber,
              limit: parseFloat(card.limit) || 0,
              currentBalance: parseFloat(card.currentBalance) || 0,
              dueDay: parseInt(card.dueDay) || 10,
              closingDay: parseInt(card.closingDay) || 5
            }
          });
          results.creditCards++;
        } catch (error) {
          results.errors.push(`Erro ao importar cartão ${card.name}: ${error}`);
        }
      }
      console.log(`✅ ${results.creditCards} cartões de crédito importados`);
    }

    // 7. Importar veículos
    if (backupData.vehicles && backupData.vehicles.length > 0) {
      console.log('\n🚗 Importando veículos...');
      
      for (const vehicle of backupData.vehicles) {
        try {
          const licensePlate = vehicle.licensePlate || vehicle.plate || `IMPORT-${Date.now()}`;
          
          await prisma.vehicle.create({
            data: {
              userId: user.id,
              name: vehicle.name,
              brand: vehicle.brand || 'Não especificado',
              model: vehicle.model || 'Não especificado',
              year: vehicle.year || new Date().getFullYear(),
              licensePlate,
              color: vehicle.color,
              plate: vehicle.plate
            }
          });
          results.vehicles++;
        } catch (error) {
          results.errors.push(`Erro ao importar veículo ${vehicle.name}: ${error}`);
        }
      }
      console.log(`✅ ${results.vehicles} veículos importados`);
    }

    // 8. Importar previsões financeiras
    if (backupData.forecastItems && backupData.forecastItems.length > 0) {
      console.log('\n📊 Importando previsões financeiras...');
      
      for (const forecast of backupData.forecastItems) {
        try {
          await prisma.forecastItem.create({
            data: {
              userId: user.id,
              description: forecast.description,
              amount: parseFloat(forecast.amount),
              type: forecast.type,
              category: forecast.category || 'Outros',
              date: new Date(forecast.date),
              dueDate: forecast.dueDate ? new Date(forecast.dueDate) : null,
              isFixed: forecast.isFixed || false
            }
          });
          results.forecastItems++;
        } catch (error) {
          results.errors.push(`Erro ao importar previsão ${forecast.description}: ${error}`);
        }
      }
      console.log(`✅ ${results.forecastItems} previsões importadas`);
    }

    // 9. Importar transações
    if (backupData.transactions && backupData.transactions.length > 0) {
      console.log('\n💰 Importando transações...');
      
      // Buscar categorias criadas
      const categories = await prisma.category.findMany({
        where: { userId: user.id }
      });
      const categoryMap = new Map(categories.map(c => [c.name, c.id]));
      
      for (const transaction of backupData.transactions) {
        try {
          const categoryId = transaction.category ? categoryMap.get(transaction.category) : null;
          
          await prisma.transaction.create({
            data: {
              userId: user.id,
              description: transaction.description,
              amount: parseFloat(transaction.amount),
              type: transaction.type,
              date: new Date(transaction.date),
              status: transaction.status || 'completed',
              categoryId
            }
          });
          results.transactions++;
        } catch (error) {
          results.errors.push(`Erro ao importar transação ${transaction.description}: ${error}`);
        }
      }
      console.log(`✅ ${results.transactions} transações importadas`);
    }

    // 10. Importar despesas de veículos
    if (backupData.vehicleExpenses && backupData.vehicleExpenses.length > 0) {
      console.log('\n⛽ Importando despesas de veículos...');
      
      // Buscar veículos criados
      const vehicles = await prisma.vehicle.findMany({
        where: { userId: user.id }
      });
      
      if (vehicles.length > 0) {
        const defaultVehicle = vehicles[0]; // Usar o primeiro veículo como padrão
        
        for (const expense of backupData.vehicleExpenses) {
          try {
            await prisma.vehicleExpense.create({
              data: {
                userId: user.id,
                vehicleId: defaultVehicle.id,
                description: expense.description,
                amount: parseFloat(expense.amount),
                type: expense.type || 'maintenance',
                date: new Date(expense.date),
                odometer: expense.odometer ? parseInt(expense.odometer) : null
              }
            });
            results.vehicleExpenses++;
          } catch (error) {
            results.errors.push(`Erro ao importar despesa de veículo ${expense.description}: ${error}`);
          }
        }
        console.log(`✅ ${results.vehicleExpenses} despesas de veículos importadas`);
      }
    }

    // 11. Importar metas financeiras
    if (backupData.financialGoals && backupData.financialGoals.length > 0) {
      console.log('\n🎯 Importando metas financeiras...');
      
      for (const goal of backupData.financialGoals) {
        try {
          await prisma.financialGoal.create({
            data: {
              userId: user.id,
              name: goal.name,
              targetAmount: parseFloat(goal.targetAmount),
              currentAmount: parseFloat(goal.currentAmount) || 0,
              deadline: new Date(goal.deadline || goal.endDate),
              category: goal.category || 'savings'
            }
          });
          results.financialGoals++;
        } catch (error) {
          results.errors.push(`Erro ao importar meta ${goal.name}: ${error}`);
        }
      }
      console.log(`✅ ${results.financialGoals} metas financeiras importadas`);
    }

    // 12. Resumo final
    const total = results.bankAccounts + results.creditCards + results.vehicles + 
                  results.forecastItems + results.transactions + results.vehicleExpenses + 
                  results.financialGoals + results.categories;

    console.log('\n🎉 RESTAURAÇÃO COMPLETA FINALIZADA!');
    console.log('\n📊 RESUMO:');
    console.log(`   🏦 Contas bancárias: ${results.bankAccounts}`);
    console.log(`   💳 Cartões de crédito: ${results.creditCards}`);
    console.log(`   🚗 Veículos: ${results.vehicles}`);
    console.log(`   📊 Previsões: ${results.forecastItems}`);
    console.log(`   💰 Transações: ${results.transactions}`);
    console.log(`   ⛽ Despesas de veículos: ${results.vehicleExpenses}`);
    console.log(`   🎯 Metas financeiras: ${results.financialGoals}`);
    console.log(`   📂 Categorias: ${results.categories}`);
    console.log(`   📊 TOTAL: ${total} itens`);

    if (results.errors.length > 0) {
      console.log(`\n⚠️ ERROS (${results.errors.length}):`);
      results.errors.slice(0, 10).forEach((error, index) => {
        console.log(`   ${index + 1}. ${error}`);
      });
      if (results.errors.length > 10) {
        console.log(`   ... e mais ${results.errors.length - 10} erros`);
      }
    }

    return results;

  } catch (error) {
    console.error('❌ Erro na restauração:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Executar se chamado diretamente
if (require.main === module) {
  restoreCompleteBackup()
    .then((results) => {
      console.log('\n✅ Restauração concluída com sucesso!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n❌ Falha na restauração:', error);
      process.exit(1);
    });
}

export { restoreCompleteBackup };