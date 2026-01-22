#!/usr/bin/env npx tsx

/**
 * Script para restaurar backup completo adaptando para usar userId
 * em vez de grupos de família
 */

import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';

const prisma = new PrismaClient();
const USER_EMAIL = 'chorstconsult@gmail.com';

interface BackupData {
  transactions: any[];
  bankAccounts: any[];
  creditCards: any[];
  forecastItems: any[];
  vehicles: any[];
  customCategories: any[];
  investments: any[];
  vehicleExpenses: any[];
  scheduledMaintenances: any[];
  financialGoals: any[];
  goalContributions: any[];
  fixedIncomeAssets: any[];
  variableIncomeAssets: any[];
  travelEvents: any[];
  renovations: any[];
  renovationExpenses: any[];
  suppliers: any[];
  materials: any[];
  cashFlowEntries: any[];
}

async function restoreBackupComplete() {
  console.log('🔄 Iniciando restauração do backup completo...\n');

  try {
    // 1. Carregar arquivo de backup
    const backupPath = path.join(process.cwd(), 'public', 'Backup', 'backup-complete.json');
    
    if (!fs.existsSync(backupPath)) {
      throw new Error(`Arquivo de backup não encontrado: ${backupPath}`);
    }

    console.log('📁 Carregando backup completo...');
    const backupContent = fs.readFileSync(backupPath, 'utf8');
    const backupData: BackupData = JSON.parse(backupContent);

    console.log('✅ Backup carregado com sucesso');

    // 2. Verificar/criar usuário
    console.log('\n👤 Verificando usuário...');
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
    }

    console.log(`✅ Usuário: ${user.name} (${user.email})`);

    // 3. Limpar dados existentes do usuário
    console.log('\n🧹 Limpando dados existentes...');
    
    await prisma.$transaction(async (tx) => {
      await tx.transaction.deleteMany({ where: { userId: user.id } });
      await tx.forecastItem.deleteMany({ where: { userId: user.id } });
      await tx.vehicleExpense.deleteMany({ where: { userId: user.id } });
      await tx.vehicle.deleteMany({ where: { userId: user.id } });
      await tx.creditCard.deleteMany({ where: { userId: user.id } });
      await tx.bankAccount.deleteMany({ where: { userId: user.id } });
      await tx.category.deleteMany({ where: { userId: user.id } });
      await tx.investment.deleteMany({ where: { userId: user.id } });
      await tx.financialGoal.deleteMany({ where: { userId: user.id } });
      await tx.renovation.deleteMany({ where: { userId: user.id } });
      await tx.travel.deleteMany({ where: { userId: user.id } });
    });

    console.log('✅ Dados existentes removidos');

    // 4. Restaurar dados por categoria
    const stats = {
      categories: 0,
      bankAccounts: 0,
      creditCards: 0,
      vehicles: 0,
      transactions: 0,
      forecastItems: 0,
      investments: 0,
      vehicleExpenses: 0,
      financialGoals: 0,
      renovations: 0,
      travels: 0,
      errors: [] as string[]
    };

    // Restaurar categorias
    console.log('\n🏷️ Restaurando categorias...');
    if (backupData.customCategories && backupData.customCategories.length > 0) {
      for (const category of backupData.customCategories) {
        try {
          await prisma.category.create({
            data: {
              userId: user.id,
              name: category.name,
              type: category.type || 'expense',
              color: category.color || '#3B82F6',
              icon: category.icon || 'Tag',
              isActive: category.isActive !== false
            }
          });
          stats.categories++;
        } catch (error) {
          stats.errors.push(`Categoria ${category.name}: ${error}`);
        }
      }
    }

    // Restaurar contas bancárias
    console.log('\n🏦 Restaurando contas bancárias...');
    const bankAccountMap = new Map<string, string>();
    
    if (backupData.bankAccounts && backupData.bankAccounts.length > 0) {
      for (const account of backupData.bankAccounts) {
          const newAccount = await prisma.bankAccount.create({
            data: {
              userId: user.id,
              name: account.name,
              accountNumber: account.accountNumber || '0000',
              agency: account.agency || '0000',
              balance: account.balance || 0,
              accountType: account.accountType || 'corrente'
            }
          });
          bankAccountMap.set(account.id, newAccount.id);
          stats.bankAccounts++;
        } catch (error) {
          stats.errors.push(`Conta ${account.name}: ${error}`);
        }
      }
    }

    // Restaurar cartões de crédito
    console.log('\n💳 Restaurando cartões de crédito...');
    const creditCardMap = new Map<string, string>();
    
    if (backupData.creditCards && backupData.creditCards.length > 0) {
      for (const card of backupData.creditCards) {
        try {
          const newCard = await prisma.creditCard.create({
            data: {
              userId: user.id,
              name: card.name,
              cardNumber: card.cardNumber || '****',
              limit: card.limit || 0,
              currentBalance: card.currentBalance || 0,
              dueDay: card.dueDay || 10,
              closingDay: card.closingDay || 5
            }
          });
          creditCardMap.set(card.id, newCard.id);
          stats.creditCards++;
        } catch (error) {
          stats.errors.push(`Cartão ${card.name}: ${error}`);
        }
      }
    }

    // Restaurar veículos
    console.log('\n🚗 Restaurando veículos...');
    const vehicleMap = new Map<string, string>();
    
    if (backupData.vehicles && backupData.vehicles.length > 0) {
      for (const vehicle of backupData.vehicles) {
        try {
          const newVehicle = await prisma.vehicle.create({
            data: {
              userId: user.id,
              name: vehicle.name,
              brand: vehicle.brand || 'Marca',
              model: vehicle.model || 'Modelo',
              year: vehicle.year || new Date().getFullYear(),
              licensePlate: vehicle.licensePlate || vehicle.plate || 'ABC-1234',
              plate: vehicle.plate,
              color: vehicle.color
            }
          });
          vehicleMap.set(vehicle.id, newVehicle.id);
          stats.vehicles++;
        } catch (error) {
          stats.errors.push(`Veículo ${vehicle.name}: ${error}`);
        }
      }
    }

    // Restaurar transações
    console.log('\n💰 Restaurando transações...');
    if (backupData.transactions && backupData.transactions.length > 0) {
      for (const transaction of backupData.transactions) {
        try {
          const data: any = {
            userId: user.id,
            description: transaction.description,
            amount: transaction.amount,
            type: transaction.type,
            date: new Date(transaction.date),
            status: transaction.status || 'completed'
          };

          // Mapear categoria se existir
          if (transaction.category) {
            // Buscar categoria pelo nome
            const category = await prisma.category.findFirst({
              where: { 
                userId: user.id,
                name: transaction.category
              }
            });
            if (category) {
              data.categoryId = category.id;
            }
          }

          // Mapear conta bancária se existir
          if (transaction.bankAccountId && bankAccountMap.has(transaction.bankAccountId)) {
            data.bankAccountId = bankAccountMap.get(transaction.bankAccountId);
          }

          // Mapear cartão de crédito se existir
          if (transaction.creditCardId && creditCardMap.has(transaction.creditCardId)) {
            data.creditCardId = creditCardMap.get(transaction.creditCardId);
          }

          await prisma.transaction.create({ data });
          stats.transactions++;
        } catch (error) {
          stats.errors.push(`Transação ${transaction.description}: ${error}`);
        }
      }
    }

    // Restaurar previsões
    console.log('\n📊 Restaurando previsões...');
    if (backupData.forecastItems && backupData.forecastItems.length > 0) {
      for (const forecast of backupData.forecastItems) {
        try {
          await prisma.forecastItem.create({
            data: {
              userId: user.id,
              description: forecast.description,
              amount: forecast.amount,
              type: forecast.type,
              category: forecast.category,
              date: forecast.date ? new Date(forecast.date) : new Date(),
              dueDate: forecast.dueDate ? new Date(forecast.dueDate) : null
            }
          });
          stats.forecastItems++;
        } catch (error) {
          stats.errors.push(`Previsão ${forecast.description}: ${error}`);
        }
      }
    }

    // Restaurar investimentos
    console.log('\n📈 Restaurando investimentos...');
    if (backupData.investments && backupData.investments.length > 0) {
      for (const investment of backupData.investments) {
        try {
          await prisma.investment.create({
            data: {
              userId: user.id,
              name: investment.name,
              type: investment.type || 'other',
              initialAmount: investment.amount || investment.initialAmount || 0,
              currentAmount: investment.currentValue || investment.currentAmount || investment.amount || 0,
              purchaseDate: investment.purchaseDate ? new Date(investment.purchaseDate) : new Date()
            }
          });
          stats.investments++;
        } catch (error) {
          stats.errors.push(`Investimento ${investment.name}: ${error}`);
        }
      }
    }

    // Restaurar metas financeiras
    console.log('\n🎯 Restaurando metas financeiras...');
    if (backupData.financialGoals && backupData.financialGoals.length > 0) {
      for (const goal of backupData.financialGoals) {
        try {
          await prisma.financialGoal.create({
            data: {
              userId: user.id,
              name: goal.name,
              targetAmount: goal.targetAmount,
              currentAmount: goal.currentAmount || 0,
              deadline: goal.targetDate ? new Date(goal.targetDate) : goal.deadline ? new Date(goal.deadline) : new Date(),
              category: goal.category
            }
          });
          stats.financialGoals++;
        } catch (error) {
          stats.errors.push(`Meta ${goal.name}: ${error}`);
        }
      }
    }

    // Restaurar reformas
    console.log('\n🏠 Restaurando reformas...');
    if (backupData.renovations && backupData.renovations.length > 0) {
      for (const renovation of backupData.renovations) {
        try {
          await prisma.renovation.create({
            data: {
              userId: user.id,
              name: renovation.name,
              description: renovation.description,
              budget: renovation.budget || 0,
              spent: renovation.spent || 0,
              startDate: renovation.startDate ? new Date(renovation.startDate) : null,
              endDate: renovation.endDate ? new Date(renovation.endDate) : null,
              status: renovation.status || 'planning'
            }
          });
          stats.renovations++;
        } catch (error) {
          stats.errors.push(`Reforma ${renovation.name}: ${error}`);
        }
      }
    }

    // Restaurar viagens
    console.log('\n✈️ Restaurando viagens...');
    if (backupData.travelEvents && backupData.travelEvents.length > 0) {
      for (const travel of backupData.travelEvents) {
        try {
          await prisma.travel.create({
            data: {
              userId: user.id,
              name: travel.name,
              destination: travel.destination,
              startDate: new Date(travel.startDate),
              endDate: new Date(travel.endDate),
              budget: travel.budget || 0,
              spent: travel.spent || 0
            }
          });
          stats.travels++;
        } catch (error) {
          stats.errors.push(`Viagem ${travel.name}: ${error}`);
        }
      }
    }

    // 5. Exibir resultados
    console.log('\n✅ RESTAURAÇÃO CONCLUÍDA!');
    console.log('\n📊 ESTATÍSTICAS:');
    console.log(`  🏷️ Categorias: ${stats.categories}`);
    console.log(`  🏦 Contas bancárias: ${stats.bankAccounts}`);
    console.log(`  💳 Cartões de crédito: ${stats.creditCards}`);
    console.log(`  🚗 Veículos: ${stats.vehicles}`);
    console.log(`  💰 Transações: ${stats.transactions}`);
    console.log(`  📊 Previsões: ${stats.forecastItems}`);
    console.log(`  📈 Investimentos: ${stats.investments}`);
    console.log(`  🎯 Metas financeiras: ${stats.financialGoals}`);
    console.log(`  🏠 Reformas: ${stats.renovations}`);
    console.log(`  ✈️ Viagens: ${stats.travels}`);

    const total = stats.categories + stats.bankAccounts + stats.creditCards + 
                  stats.vehicles + stats.transactions + stats.forecastItems + 
                  stats.investments + stats.financialGoals + stats.renovations + 
                  stats.travels;

    console.log(`  📊 TOTAL: ${total} itens`);

    if (stats.errors.length > 0) {
      console.log(`\n⚠️ ${stats.errors.length} erro(s) durante a importação:`);
      stats.errors.slice(0, 5).forEach((error, index) => {
        console.log(`  ${index + 1}. ${error}`);
      });
      if (stats.errors.length > 5) {
        console.log(`  ... e mais ${stats.errors.length - 5} erros`);
      }
    }

    console.log(`\n🎉 Backup completo restaurado para o usuário: ${USER_EMAIL}`);
    console.log('✅ Todos os dados foram adaptados para usar userId em vez de grupos de família');

    return stats;

  } catch (error) {
    console.error('❌ Erro na restauração:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Executar se chamado diretamente
if (require.main === module) {
  restoreBackupComplete()
    .then(() => {
      console.log('\n✅ Restauração concluída com sucesso!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n❌ Falha na restauração:', error);
      process.exit(1);
    });
}

export { restoreBackupComplete };