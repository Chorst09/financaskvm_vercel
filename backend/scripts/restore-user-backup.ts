#!/usr/bin/env tsx

/**
 * Script para restaurar dados de backup do usuário
 * 
 * Este script processa um arquivo JSON de backup e restaura os dados
 * usando a API de upload-and-restore existente.
 * 
 * Uso: npx tsx scripts/restore-user-backup.ts <caminho-do-arquivo-backup.json> <email-do-usuario>
 */

import { readFileSync } from 'fs';
import { join } from 'path';
import { prisma } from '../src/lib/prisma';

interface BackupData {
  financasZenVehicles?: any[];
  financasZenForecastItems?: any[];
  financasZenVehicleExpenses?: any[];
  financasZenFinancialGoals?: any[];
  financasZenRenovations?: any[];
  financasZenBankAccounts?: any[];
  financasZenCreditCards?: any[];
  financasZenTransactions?: any[];
  financasZenCategories?: any[];
  financasZenInvestments?: any[];
  financasZenTravels?: any[];
  // Metadados
  metadata?: {
    totalItems: number;
    exportDate: string;
    domain: string;
  };
}

interface ProcessedBackupData {
  vehicles: any[];
  forecastItems: any[];
  vehicleExpenses: any[];
  financialGoals: any[];
  renovations: any[];
  bankAccounts: any[];
  creditCards: any[];
  transactions: any[];
  customCategories: any[];
  investments: any[];
  travels: any[];
}

async function main() {
  const args = process.argv.slice(2);
  
  if (args.length < 2) {
    console.log('❌ Uso: npx tsx scripts/restore-user-backup.ts <caminho-do-arquivo-backup.json> <email-do-usuario>');
    console.log('');
    console.log('Exemplo:');
    console.log('  npx tsx scripts/restore-user-backup.ts ./backup-data.json user@example.com');
    process.exit(1);
  }

  const [backupFilePath, userEmail] = args;

  try {
    console.log('🔍 Verificando usuário...');
    
    // Verificar se o usuário existe
    const user = await prisma.user.findUnique({
      where: { email: userEmail },
      select: { id: true, email: true, name: true, status: true }
    });

    if (!user) {
      console.error(`❌ Usuário não encontrado: ${userEmail}`);
      process.exit(1);
    }

    console.log('✅ Usuário encontrado:', {
      id: user.id,
      email: user.email,
      name: user.name,
      status: user.status
    });

    console.log('📖 Lendo arquivo de backup...');
    
    // Ler arquivo de backup
    let backupData: BackupData;
    try {
      const fileContent = readFileSync(backupFilePath, 'utf-8');
      backupData = JSON.parse(fileContent);
    } catch (error) {
      console.error('❌ Erro ao ler arquivo de backup:', error);
      process.exit(1);
    }

    console.log('📊 Estrutura do backup:', {
      vehicles: backupData.financasZenVehicles?.length || 0,
      forecastItems: backupData.financasZenForecastItems?.length || 0,
      vehicleExpenses: backupData.financasZenVehicleExpenses?.length || 0,
      financialGoals: backupData.financasZenFinancialGoals?.length || 0,
      renovations: backupData.financasZenRenovations?.length || 0,
      bankAccounts: backupData.financasZenBankAccounts?.length || 0,
      creditCards: backupData.financasZenCreditCards?.length || 0,
      transactions: backupData.financasZenTransactions?.length || 0,
      categories: backupData.financasZenCategories?.length || 0,
      investments: backupData.financasZenInvestments?.length || 0,
      travels: backupData.financasZenTravels?.length || 0,
      metadata: backupData.metadata
    });

    console.log('🔄 Processando dados para formato compatível...');
    
    // Processar dados para formato compatível com a API
    const processedData: ProcessedBackupData = {
      vehicles: [],
      forecastItems: [],
      vehicleExpenses: [],
      financialGoals: [],
      renovations: [],
      bankAccounts: [],
      creditCards: [],
      transactions: [],
      customCategories: [],
      investments: [],
      travels: []
    };

    // Processar veículos
    if (backupData.financasZenVehicles) {
      processedData.vehicles = backupData.financasZenVehicles.map(vehicle => ({
        id: vehicle.id || `vehicle-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        name: vehicle.name || 'Veículo sem nome',
        brand: vehicle.brand || 'Não especificado',
        model: vehicle.model || 'Não especificado',
        year: vehicle.year || new Date().getFullYear(),
        licensePlate: vehicle.licensePlate || vehicle.plate || `IMPORT-${Date.now()}`,
        plate: vehicle.plate || vehicle.licensePlate,
        color: vehicle.color || null,
        purchaseOdometer: vehicle.purchaseOdometer || null,
        photoUrl: vehicle.photoUrl || null
      }));
    }

    // Processar previsões (forecast items)
    if (backupData.financasZenForecastItems) {
      processedData.forecastItems = backupData.financasZenForecastItems.map(item => ({
        id: item.id || `forecast-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        description: item.description || 'Sem descrição',
        amount: parseFloat(item.amount) || 0,
        type: item.type || 'expense',
        category: item.category || 'Sem categoria',
        date: item.date || new Date().toISOString(),
        dueDate: item.dueDate || null,
        creditCardId: item.creditCardId || null,
        bankAccountId: item.bankAccountId || null,
        explicitBankName: item.explicitBankName || null,
        isFixed: item.isFixed || false,
        installmentId: item.installmentId || null,
        currentInstallment: item.currentInstallment || null,
        totalInstallments: item.totalInstallments || null
      }));
    }

    // Processar despesas de veículos
    if (backupData.financasZenVehicleExpenses) {
      processedData.vehicleExpenses = backupData.financasZenVehicleExpenses.map(expense => ({
        id: expense.id || `expense-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        description: expense.description || 'Despesa de veículo',
        amount: parseFloat(expense.amount) || 0,
        type: expense.type || 'fuel',
        date: expense.date || new Date().toISOString(),
        odometer: expense.odometer || null,
        fuelType: expense.fuelType || null,
        quantity: expense.quantity || null,
        pricePerLiter: expense.pricePerLiter || null,
        vehicleId: expense.vehicleId
      }));
    }

    // Processar metas financeiras
    if (backupData.financasZenFinancialGoals) {
      processedData.financialGoals = backupData.financasZenFinancialGoals.map(goal => ({
        id: goal.id || `goal-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        name: goal.name || 'Meta sem nome',
        targetAmount: parseFloat(goal.targetAmount) || 0,
        currentAmount: parseFloat(goal.currentAmount) || 0,
        deadline: goal.deadline || goal.endDate || new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
        category: goal.category || null
      }));
    }

    // Processar reformas
    if (backupData.financasZenRenovations) {
      processedData.renovations = backupData.financasZenRenovations.map(renovation => ({
        id: renovation.id || `renovation-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        name: renovation.name || 'Reforma sem nome',
        description: renovation.description || null,
        budget: parseFloat(renovation.budget) || 0,
        spent: parseFloat(renovation.spent) || 0,
        status: renovation.status || 'planning',
        startDate: renovation.startDate || null,
        endDate: renovation.endDate || null
      }));
    }

    // Processar contas bancárias
    if (backupData.financasZenBankAccounts) {
      processedData.bankAccounts = backupData.financasZenBankAccounts.map(account => ({
        id: account.id || `bank-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        bankName: account.name || account.bankName || 'Conta sem nome',
        accountNumber: account.accountNumber || `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        agency: account.agency || '0000',
        balance: parseFloat(account.balance) || 0,
        overdraftLimit: parseFloat(account.accountLimit) || 0,
        accountType: account.accountType || 'checking',
        logoKey: account.logoKey || null,
        photoUrl: account.photoUrl || null
      }));
    }

    // Processar cartões de crédito
    if (backupData.financasZenCreditCards) {
      processedData.creditCards = backupData.financasZenCreditCards.map(card => ({
        id: card.id || `card-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        bankName: card.name || card.bankName || 'Cartão sem nome',
        cardNumber: card.cardNumber || `****-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        creditLimit: parseFloat(card.limit) || 0,
        currentBalance: parseFloat(card.currentBalance) || 0,
        dueDateDay: card.dueDay || 10,
        cardFlag: card.logoKey || null,
        photoUrl: card.photoUrl || null
      }));
    }

    // Processar transações
    if (backupData.financasZenTransactions) {
      processedData.transactions = backupData.financasZenTransactions.map(transaction => ({
        id: transaction.id || `transaction-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        description: transaction.description || 'Transação sem descrição',
        amount: parseFloat(transaction.amount) || 0,
        type: transaction.type || 'expense',
        date: transaction.date || new Date().toISOString(),
        status: transaction.status || 'paid',
        bankAccountId: transaction.bankAccountId || null,
        creditCardId: transaction.creditCardId || null
      }));
    }

    // Processar categorias
    if (backupData.financasZenCategories) {
      processedData.customCategories = backupData.financasZenCategories.map(category => ({
        id: category.id || `category-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        name: category.name || 'Categoria sem nome',
        type: category.type || 'expense',
        color: category.color || '#3b82f6',
        icon: category.icon || 'HelpCircle'
      }));
    }

    // Processar investimentos
    if (backupData.financasZenInvestments) {
      processedData.investments = backupData.financasZenInvestments.map(investment => ({
        id: investment.id || `investment-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        name: investment.name || 'Investimento sem nome',
        type: investment.type || 'renda_fixa',
        initialAmount: parseFloat(investment.initialAmount) || 0,
        currentAmount: parseFloat(investment.currentAmount) || 0,
        purchaseDate: investment.purchaseDate || new Date().toISOString()
      }));
    }

    // Processar viagens
    if (backupData.financasZenTravels) {
      processedData.travels = backupData.financasZenTravels.map(travel => ({
        id: travel.id || `travel-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        name: travel.name || 'Viagem sem nome',
        destination: travel.destination || 'Destino não especificado',
        budget: parseFloat(travel.budget) || 0,
        spent: parseFloat(travel.spent) || 0,
        startDate: travel.startDate || new Date().toISOString(),
        endDate: travel.endDate || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
      }));
    }

    console.log('📊 Dados processados:', {
      vehicles: processedData.vehicles.length,
      forecastItems: processedData.forecastItems.length,
      vehicleExpenses: processedData.vehicleExpenses.length,
      financialGoals: processedData.financialGoals.length,
      renovations: processedData.renovations.length,
      bankAccounts: processedData.bankAccounts.length,
      creditCards: processedData.creditCards.length,
      transactions: processedData.transactions.length,
      customCategories: processedData.customCategories.length,
      investments: processedData.investments.length,
      travels: processedData.travels.length
    });

    console.log('💾 Iniciando restauração no banco de dados...');

    // Usar transação para garantir consistência
    const results = await prisma.$transaction(async (tx) => {
      const results = {
        vehicles: 0,
        forecastItems: 0,
        vehicleExpenses: 0,
        financialGoals: 0,
        renovations: 0,
        bankAccounts: 0,
        creditCards: 0,
        transactions: 0,
        customCategories: 0,
        investments: 0,
        travels: 0,
        errors: [] as string[]
      };

      // 1. Restaurar categorias primeiro (dependência para transações)
      console.log('🏷️ Restaurando categorias...');
      for (const category of processedData.customCategories) {
        try {
          await tx.category.upsert({
            where: { id: category.id },
            create: {
              id: category.id,
              name: category.name,
              type: category.type,
              color: category.color,
              icon: category.icon,
              userId: user.id
            },
            update: {
              name: category.name,
              type: category.type,
              color: category.color,
              icon: category.icon
            }
          });
          results.customCategories++;
        } catch (error) {
          const errorMsg = `Categoria ${category.name}: ${(error as Error).message}`;
          console.error('❌', errorMsg);
          results.errors.push(errorMsg);
        }
      }

      // 2. Restaurar contas bancárias
      console.log('🏦 Restaurando contas bancárias...');
      for (const account of processedData.bankAccounts) {
        try {
          await tx.bankAccount.upsert({
            where: { id: account.id },
            create: {
              id: account.id,
              name: account.bankName,
              accountNumber: account.accountNumber,
              agency: account.agency,
              balance: account.balance,
              accountLimit: account.overdraftLimit,
              accountType: account.accountType === 'checking' ? 'corrente' : 'corrente',
              logoKey: account.logoKey,
              photoUrl: account.photoUrl,
              userId: user.id
            },
            update: {
              name: account.bankName,
              balance: account.balance,
              accountLimit: account.overdraftLimit,
              logoKey: account.logoKey,
              photoUrl: account.photoUrl
            }
          });
          results.bankAccounts++;
        } catch (error) {
          const errorMsg = `Conta ${account.bankName}: ${(error as Error).message}`;
          console.error('❌', errorMsg);
          results.errors.push(errorMsg);
        }
      }

      // 3. Restaurar cartões de crédito
      console.log('💳 Restaurando cartões de crédito...');
      for (const card of processedData.creditCards) {
        try {
          await tx.creditCard.upsert({
            where: { id: card.id },
            create: {
              id: card.id,
              name: card.bankName,
              cardNumber: card.cardNumber,
              limit: card.creditLimit,
              currentBalance: card.currentBalance,
              dueDay: card.dueDateDay,
              closingDay: Math.max(1, card.dueDateDay - 5),
              logoKey: card.cardFlag,
              photoUrl: card.photoUrl,
              userId: user.id
            },
            update: {
              name: card.bankName,
              limit: card.creditLimit,
              currentBalance: card.currentBalance,
              dueDay: card.dueDateDay,
              closingDay: Math.max(1, card.dueDateDay - 5),
              logoKey: card.cardFlag,
              photoUrl: card.photoUrl
            }
          });
          results.creditCards++;
        } catch (error) {
          const errorMsg = `Cartão ${card.bankName}: ${(error as Error).message}`;
          console.error('❌', errorMsg);
          results.errors.push(errorMsg);
        }
      }

      // 4. Restaurar veículos
      console.log('🚗 Restaurando veículos...');
      for (const vehicle of processedData.vehicles) {
        try {
          await tx.vehicle.upsert({
            where: { id: vehicle.id },
            create: {
              id: vehicle.id,
              name: vehicle.name,
              brand: vehicle.brand,
              model: vehicle.model,
              year: vehicle.year,
              licensePlate: vehicle.licensePlate,
              plate: vehicle.plate,
              color: vehicle.color,
              purchaseOdometer: vehicle.purchaseOdometer,
              photoUrl: vehicle.photoUrl,
              userId: user.id
            },
            update: {
              name: vehicle.name,
              brand: vehicle.brand,
              model: vehicle.model,
              year: vehicle.year,
              color: vehicle.color,
              purchaseOdometer: vehicle.purchaseOdometer,
              photoUrl: vehicle.photoUrl
            }
          });
          results.vehicles++;
        } catch (error) {
          const errorMsg = `Veículo ${vehicle.name}: ${(error as Error).message}`;
          console.error('❌', errorMsg);
          results.errors.push(errorMsg);
        }
      }

      // 5. Restaurar metas financeiras
      console.log('🎯 Restaurando metas financeiras...');
      for (const goal of processedData.financialGoals) {
        try {
          await tx.financialGoal.upsert({
            where: { id: goal.id },
            create: {
              id: goal.id,
              name: goal.name,
              targetAmount: goal.targetAmount,
              currentAmount: goal.currentAmount,
              deadline: new Date(goal.deadline),
              category: goal.category,
              userId: user.id
            },
            update: {
              name: goal.name,
              targetAmount: goal.targetAmount,
              currentAmount: goal.currentAmount,
              deadline: new Date(goal.deadline),
              category: goal.category
            }
          });
          results.financialGoals++;
        } catch (error) {
          const errorMsg = `Meta ${goal.name}: ${(error as Error).message}`;
          console.error('❌', errorMsg);
          results.errors.push(errorMsg);
        }
      }

      // 6. Restaurar reformas
      console.log('🏠 Restaurando reformas...');
      for (const renovation of processedData.renovations) {
        try {
          await tx.renovation.upsert({
            where: { id: renovation.id },
            create: {
              id: renovation.id,
              name: renovation.name,
              description: renovation.description,
              budget: renovation.budget,
              spent: renovation.spent,
              status: renovation.status,
              startDate: renovation.startDate ? new Date(renovation.startDate) : null,
              endDate: renovation.endDate ? new Date(renovation.endDate) : null,
              userId: user.id
            },
            update: {
              name: renovation.name,
              description: renovation.description,
              budget: renovation.budget,
              spent: renovation.spent,
              status: renovation.status,
              startDate: renovation.startDate ? new Date(renovation.startDate) : null,
              endDate: renovation.endDate ? new Date(renovation.endDate) : null
            }
          });
          results.renovations++;
        } catch (error) {
          const errorMsg = `Reforma ${renovation.name}: ${(error as Error).message}`;
          console.error('❌', errorMsg);
          results.errors.push(errorMsg);
        }
      }

      // 7. Restaurar investimentos
      console.log('📈 Restaurando investimentos...');
      for (const investment of processedData.investments) {
        try {
          await tx.investment.upsert({
            where: { id: investment.id },
            create: {
              id: investment.id,
              name: investment.name,
              type: investment.type,
              initialAmount: investment.initialAmount,
              currentAmount: investment.currentAmount,
              purchaseDate: new Date(investment.purchaseDate),
              userId: user.id
            },
            update: {
              name: investment.name,
              type: investment.type,
              initialAmount: investment.initialAmount,
              currentAmount: investment.currentAmount,
              purchaseDate: new Date(investment.purchaseDate)
            }
          });
          results.investments++;
        } catch (error) {
          const errorMsg = `Investimento ${investment.name}: ${(error as Error).message}`;
          console.error('❌', errorMsg);
          results.errors.push(errorMsg);
        }
      }

      // 8. Restaurar viagens
      console.log('✈️ Restaurando viagens...');
      for (const travel of processedData.travels) {
        try {
          await tx.travel.upsert({
            where: { id: travel.id },
            create: {
              id: travel.id,
              name: travel.name,
              destination: travel.destination,
              budget: travel.budget,
              spent: travel.spent,
              startDate: new Date(travel.startDate),
              endDate: new Date(travel.endDate),
              userId: user.id
            },
            update: {
              name: travel.name,
              destination: travel.destination,
              budget: travel.budget,
              spent: travel.spent,
              startDate: new Date(travel.startDate),
              endDate: new Date(travel.endDate)
            }
          });
          results.travels++;
        } catch (error) {
          const errorMsg = `Viagem ${travel.name}: ${(error as Error).message}`;
          console.error('❌', errorMsg);
          results.errors.push(errorMsg);
        }
      }

      // 9. Restaurar transações
      console.log('💰 Restaurando transações...');
      for (const transaction of processedData.transactions) {
        try {
          await tx.transaction.upsert({
            where: { id: transaction.id },
            create: {
              id: transaction.id,
              description: transaction.description,
              amount: transaction.amount,
              type: transaction.type,
              date: new Date(transaction.date),
              status: transaction.status === 'paid' ? 'completed' : 'pending',
              bankAccountId: transaction.bankAccountId,
              creditCardId: transaction.creditCardId,
              userId: user.id
            },
            update: {
              description: transaction.description,
              amount: transaction.amount,
              type: transaction.type,
              date: new Date(transaction.date),
              status: transaction.status === 'paid' ? 'completed' : 'pending',
              bankAccountId: transaction.bankAccountId,
              creditCardId: transaction.creditCardId
            }
          });
          results.transactions++;
        } catch (error) {
          const errorMsg = `Transação ${transaction.description}: ${(error as Error).message}`;
          console.error('❌', errorMsg);
          results.errors.push(errorMsg);
        }
      }

      // 10. Restaurar previsões
      console.log('📊 Restaurando previsões...');
      for (const forecast of processedData.forecastItems) {
        try {
          await tx.forecastItem.upsert({
            where: { id: forecast.id },
            create: {
              id: forecast.id,
              description: forecast.description,
              amount: forecast.amount,
              type: forecast.type,
              category: forecast.category,
              date: new Date(forecast.date),
              dueDate: forecast.dueDate ? new Date(forecast.dueDate) : null,
              creditCardId: forecast.creditCardId,
              bankAccountId: forecast.bankAccountId,
              explicitBankName: forecast.explicitBankName,
              isFixed: forecast.isFixed,
              installmentId: forecast.installmentId,
              currentInstallment: forecast.currentInstallment,
              totalInstallments: forecast.totalInstallments,
              userId: user.id
            },
            update: {
              description: forecast.description,
              amount: forecast.amount,
              type: forecast.type,
              category: forecast.category,
              date: new Date(forecast.date),
              dueDate: forecast.dueDate ? new Date(forecast.dueDate) : null,
              creditCardId: forecast.creditCardId,
              bankAccountId: forecast.bankAccountId,
              explicitBankName: forecast.explicitBankName,
              isFixed: forecast.isFixed,
              installmentId: forecast.installmentId,
              currentInstallment: forecast.currentInstallment,
              totalInstallments: forecast.totalInstallments
            }
          });
          results.forecastItems++;
        } catch (error) {
          const errorMsg = `Previsão ${forecast.description}: ${(error as Error).message}`;
          console.error('❌', errorMsg);
          results.errors.push(errorMsg);
        }
      }

      // 11. Restaurar despesas de veículos
      console.log('⛽ Restaurando despesas de veículos...');
      for (const expense of processedData.vehicleExpenses) {
        try {
          // Verificar se o veículo existe
          const vehicleExists = await tx.vehicle.findUnique({
            where: { id: expense.vehicleId }
          });

          if (!vehicleExists) {
            results.errors.push(`Despesa ${expense.description}: Veículo não encontrado`);
            continue;
          }

          await tx.vehicleExpense.upsert({
            where: { id: expense.id },
            create: {
              id: expense.id,
              description: expense.description,
              amount: expense.amount,
              type: expense.type,
              date: new Date(expense.date),
              odometer: expense.odometer,
              fuelType: expense.fuelType,
              quantity: expense.quantity,
              pricePerLiter: expense.pricePerLiter,
              vehicleId: expense.vehicleId,
              userId: user.id
            },
            update: {
              description: expense.description,
              amount: expense.amount,
              type: expense.type,
              date: new Date(expense.date),
              odometer: expense.odometer,
              fuelType: expense.fuelType,
              quantity: expense.quantity,
              pricePerLiter: expense.pricePerLiter
            }
          });
          results.vehicleExpenses++;
        } catch (error) {
          const errorMsg = `Despesa ${expense.description}: ${(error as Error).message}`;
          console.error('❌', errorMsg);
          results.errors.push(errorMsg);
        }
      }

      return results;
    });

    console.log('✅ Restauração concluída!');
    console.log('📊 Resultados:', {
      categorias: results.customCategories,
      contasBancarias: results.bankAccounts,
      cartoesCredito: results.creditCards,
      veiculos: results.vehicles,
      metasFinanceiras: results.financialGoals,
      reformas: results.renovations,
      investimentos: results.investments,
      viagens: results.travels,
      transacoes: results.transactions,
      previsoes: results.forecastItems,
      despesasVeiculos: results.vehicleExpenses,
      erros: results.errors.length
    });

    if (results.errors.length > 0) {
      console.log('⚠️ Erros encontrados:');
      results.errors.forEach(error => console.log(`  - ${error}`));
    }

    console.log('🎉 Dados restaurados com sucesso para o usuário:', userEmail);

  } catch (error) {
    console.error('❌ Erro durante a restauração:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch(console.error);