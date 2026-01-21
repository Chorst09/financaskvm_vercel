#!/usr/bin/env tsx

/**
 * Script completo para restaurar backup com 332+ itens
 * 
 * Este script é otimizado para lidar com grandes volumes de dados
 * e inclui todas as funcionalidades de restauração.
 * 
 * Uso: npx tsx scripts/restore-full-backup.ts <email-usuario> <arquivo-backup.json>
 */

import { readFileSync } from 'fs';
import { prisma } from '../src/lib/prisma';

interface BackupMetadata {
  totalItems: number;
  exportDate: string;
  domain: string;
}

interface FullBackupData {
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
  metadata?: BackupMetadata;
}

async function main() {
  const args = process.argv.slice(2);
  
  if (args.length < 2) {
    console.log('❌ Uso: npx tsx scripts/restore-full-backup.ts <email-usuario> <arquivo-backup.json>');
    console.log('');
    console.log('Exemplo:');
    console.log('  npx tsx scripts/restore-full-backup.ts user@example.com backup-completo.json');
    process.exit(1);
  }

  const [userEmail, backupFile] = args;

  console.log('🔄 Iniciando restauração completa de dados...');
  console.log(`📧 Usuário: ${userEmail}`);
  console.log(`📁 Arquivo: ${backupFile}`);
  console.log('');

  try {
    // 1. Verificar/Criar usuário
    console.log('👤 Verificando usuário...');
    let user = await prisma.user.findUnique({
      where: { email: userEmail },
      select: { id: true, email: true, name: true, status: true }
    });

    if (!user) {
      console.log('🆕 Usuário não encontrado. Criando automaticamente...');
      const newUser = await prisma.user.create({
        data: {
          email: userEmail,
          name: userEmail.split('@')[0],
          status: 'active',
          licenseStatus: 'active',
          licenseExpiry: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 ano
          role: 'user'
        }
      });
      
      user = {
        id: newUser.id,
        email: newUser.email,
        name: newUser.name,
        status: newUser.status
      };
      
      console.log('✅ Usuário criado com sucesso!');
    }

    console.log(`✅ Usuário: ${user.name} (${user.email})`);
    console.log('');

    // 2. Ler arquivo de backup
    console.log('📖 Carregando arquivo de backup...');
    let backupData: FullBackupData;
    
    try {
      const fileContent = readFileSync(backupFile, 'utf-8');
      backupData = JSON.parse(fileContent);
    } catch (error) {
      console.error('❌ Erro ao ler arquivo:', error);
      process.exit(1);
    }

    // 3. Analisar estrutura do backup
    console.log('📊 Analisando estrutura do backup...');
    const structure = {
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
      travels: backupData.financasZenTravels?.length || 0
    };

    console.log('📋 Dados encontrados:');
    Object.entries(structure).forEach(([key, count]) => {
      if (count > 0) {
        console.log(`  ${getEmoji(key)} ${getLabel(key)}: ${count} itens`);
      }
    });

    if (backupData.metadata) {
      console.log('');
      console.log('ℹ️ Metadados do backup:');
      console.log(`  📊 Total de itens: ${backupData.metadata.totalItems}`);
      console.log(`  📅 Data de exportação: ${new Date(backupData.metadata.exportDate).toLocaleDateString('pt-BR')}`);
      console.log(`  🌐 Domínio: ${backupData.metadata.domain}`);
    }

    const totalItems = Object.values(structure).reduce((sum, count) => sum + count, 0);
    console.log(`\n🎯 Total a restaurar: ${totalItems} itens`);
    console.log('');

    // 4. Confirmar antes de prosseguir
    if (totalItems > 100) {
      console.log('⚠️ Este é um backup grande. A restauração pode levar alguns minutos...');
      console.log('');
    }

    // 5. Iniciar restauração
    console.log('💾 Iniciando restauração em transação única...');
    const startTime = Date.now();

    const results = await prisma.$transaction(async (tx) => {
      const results = {
        categories: 0,
        bankAccounts: 0,
        creditCards: 0,
        vehicles: 0,
        financialGoals: 0,
        renovations: 0,
        investments: 0,
        travels: 0,
        transactions: 0,
        forecastItems: 0,
        vehicleExpenses: 0,
        errors: [] as string[]
      };

      // Função auxiliar para log de progresso
      const logProgress = (current: number, total: number, type: string) => {
        if (total > 50 && current % Math.ceil(total / 10) === 0) {
          const percent = Math.round((current / total) * 100);
          console.log(`  📈 ${type}: ${current}/${total} (${percent}%)`);
        }
      };

      // 1. Categorias (primeiro - dependência para transações)
      if (backupData.financasZenCategories?.length) {
        console.log(`🏷️ Restaurando ${backupData.financasZenCategories.length} categorias...`);
        for (const [index, category] of backupData.financasZenCategories.entries()) {
          try {
            await tx.category.upsert({
              where: { id: category.id },
              create: {
                id: category.id,
                name: category.name,
                type: category.type,
                color: category.color || '#3b82f6',
                icon: category.icon || 'HelpCircle',
                userId: user.id
              },
              update: {
                name: category.name,
                type: category.type,
                color: category.color || '#3b82f6',
                icon: category.icon || 'HelpCircle'
              }
            });
            results.categories++;
            logProgress(index + 1, backupData.financasZenCategories.length, 'Categorias');
          } catch (error) {
            results.errors.push(`Categoria ${category.name}: ${(error as Error).message}`);
          }
        }
        console.log(`  ✅ ${results.categories} categorias restauradas`);
      }

      // 2. Contas bancárias
      if (backupData.financasZenBankAccounts?.length) {
        console.log(`🏦 Restaurando ${backupData.financasZenBankAccounts.length} contas bancárias...`);
        for (const [index, account] of backupData.financasZenBankAccounts.entries()) {
          try {
            await tx.bankAccount.upsert({
              where: { id: account.id },
              create: {
                id: account.id,
                name: account.name || account.bankName || 'Conta Importada',
                accountNumber: account.accountNumber || `${Date.now()}-${index}`,
                agency: account.agency || '0000',
                balance: parseFloat(account.balance) || 0,
                accountLimit: parseFloat(account.accountLimit || account.overdraftLimit) || 0,
                accountType: account.accountType === 'checking' ? 'corrente' : (account.accountType || 'corrente'),
                logoKey: account.logoKey || null,
                photoUrl: account.photoUrl || null,
                userId: user.id
              },
              update: {
                name: account.name || account.bankName,
                balance: parseFloat(account.balance) || 0,
                accountLimit: parseFloat(account.accountLimit || account.overdraftLimit) || 0,
                logoKey: account.logoKey,
                photoUrl: account.photoUrl
              }
            });
            results.bankAccounts++;
            logProgress(index + 1, backupData.financasZenBankAccounts.length, 'Contas');
          } catch (error) {
            results.errors.push(`Conta ${account.name}: ${(error as Error).message}`);
          }
        }
        console.log(`  ✅ ${results.bankAccounts} contas bancárias restauradas`);
      }

      // 3. Cartões de crédito
      if (backupData.financasZenCreditCards?.length) {
        console.log(`💳 Restaurando ${backupData.financasZenCreditCards.length} cartões de crédito...`);
        for (const [index, card] of backupData.financasZenCreditCards.entries()) {
          try {
            await tx.creditCard.upsert({
              where: { id: card.id },
              create: {
                id: card.id,
                name: card.name || card.bankName || 'Cartão Importado',
                cardNumber: card.cardNumber || `****-${index.toString().padStart(4, '0')}`,
                limit: parseFloat(card.limit || card.creditLimit) || 0,
                currentBalance: parseFloat(card.currentBalance) || 0,
                dueDay: parseInt(card.dueDay || card.dueDateDay) || 10,
                closingDay: Math.max(1, (parseInt(card.dueDay || card.dueDateDay) || 10) - 5),
                logoKey: card.logoKey || card.cardFlag || null,
                photoUrl: card.photoUrl || null,
                userId: user.id
              },
              update: {
                name: card.name || card.bankName,
                limit: parseFloat(card.limit || card.creditLimit) || 0,
                currentBalance: parseFloat(card.currentBalance) || 0,
                dueDay: parseInt(card.dueDay || card.dueDateDay) || 10,
                closingDay: Math.max(1, (parseInt(card.dueDay || card.dueDateDay) || 10) - 5),
                logoKey: card.logoKey || card.cardFlag,
                photoUrl: card.photoUrl
              }
            });
            results.creditCards++;
            logProgress(index + 1, backupData.financasZenCreditCards.length, 'Cartões');
          } catch (error) {
            results.errors.push(`Cartão ${card.name}: ${(error as Error).message}`);
          }
        }
        console.log(`  ✅ ${results.creditCards} cartões de crédito restaurados`);
      }

      // 4. Veículos
      if (backupData.financasZenVehicles?.length) {
        console.log(`🚗 Restaurando ${backupData.financasZenVehicles.length} veículos...`);
        for (const [index, vehicle] of backupData.financasZenVehicles.entries()) {
          try {
            await tx.vehicle.upsert({
              where: { id: vehicle.id },
              create: {
                id: vehicle.id,
                name: vehicle.name || 'Veículo Importado',
                brand: vehicle.brand || 'Não especificado',
                model: vehicle.model || 'Não especificado',
                year: parseInt(vehicle.year) || new Date().getFullYear(),
                licensePlate: vehicle.licensePlate || vehicle.plate || `IMP-${Date.now()}-${index}`,
                plate: vehicle.plate || vehicle.licensePlate,
                color: vehicle.color || null,
                purchaseOdometer: vehicle.purchaseOdometer ? parseInt(vehicle.purchaseOdometer) : null,
                photoUrl: vehicle.photoUrl || null,
                logoKey: vehicle.logoKey || null,
                userId: user.id
              },
              update: {
                name: vehicle.name,
                brand: vehicle.brand,
                model: vehicle.model,
                year: parseInt(vehicle.year) || new Date().getFullYear(),
                color: vehicle.color,
                purchaseOdometer: vehicle.purchaseOdometer ? parseInt(vehicle.purchaseOdometer) : null,
                photoUrl: vehicle.photoUrl,
                logoKey: vehicle.logoKey
              }
            });
            results.vehicles++;
            logProgress(index + 1, backupData.financasZenVehicles.length, 'Veículos');
          } catch (error) {
            results.errors.push(`Veículo ${vehicle.name}: ${(error as Error).message}`);
          }
        }
        console.log(`  ✅ ${results.vehicles} veículos restaurados`);
      }

      // 5. Metas financeiras
      if (backupData.financasZenFinancialGoals?.length) {
        console.log(`🎯 Restaurando ${backupData.financasZenFinancialGoals.length} metas financeiras...`);
        for (const [index, goal] of backupData.financasZenFinancialGoals.entries()) {
          try {
            await tx.financialGoal.upsert({
              where: { id: goal.id },
              create: {
                id: goal.id,
                name: goal.name || 'Meta Importada',
                targetAmount: parseFloat(goal.targetAmount) || 0,
                currentAmount: parseFloat(goal.currentAmount) || 0,
                deadline: new Date(goal.deadline || goal.endDate || Date.now() + 365 * 24 * 60 * 60 * 1000),
                category: goal.category || null,
                userId: user.id
              },
              update: {
                name: goal.name,
                targetAmount: parseFloat(goal.targetAmount) || 0,
                currentAmount: parseFloat(goal.currentAmount) || 0,
                deadline: new Date(goal.deadline || goal.endDate),
                category: goal.category
              }
            });
            results.financialGoals++;
            logProgress(index + 1, backupData.financasZenFinancialGoals.length, 'Metas');
          } catch (error) {
            results.errors.push(`Meta ${goal.name}: ${(error as Error).message}`);
          }
        }
        console.log(`  ✅ ${results.financialGoals} metas financeiras restauradas`);
      }

      // 6. Reformas
      if (backupData.financasZenRenovations?.length) {
        console.log(`🏠 Restaurando ${backupData.financasZenRenovations.length} reformas...`);
        for (const [index, renovation] of backupData.financasZenRenovations.entries()) {
          try {
            await tx.renovation.upsert({
              where: { id: renovation.id },
              create: {
                id: renovation.id,
                name: renovation.name || 'Reforma Importada',
                description: renovation.description || null,
                budget: parseFloat(renovation.budget) || 0,
                spent: parseFloat(renovation.spent) || 0,
                status: renovation.status || 'planning',
                startDate: renovation.startDate ? new Date(renovation.startDate) : null,
                endDate: renovation.endDate ? new Date(renovation.endDate) : null,
                userId: user.id
              },
              update: {
                name: renovation.name,
                description: renovation.description,
                budget: parseFloat(renovation.budget) || 0,
                spent: parseFloat(renovation.spent) || 0,
                status: renovation.status,
                startDate: renovation.startDate ? new Date(renovation.startDate) : null,
                endDate: renovation.endDate ? new Date(renovation.endDate) : null
              }
            });
            results.renovations++;
            logProgress(index + 1, backupData.financasZenRenovations.length, 'Reformas');
          } catch (error) {
            results.errors.push(`Reforma ${renovation.name}: ${(error as Error).message}`);
          }
        }
        console.log(`  ✅ ${results.renovations} reformas restauradas`);
      }

      // 7. Investimentos
      if (backupData.financasZenInvestments?.length) {
        console.log(`📈 Restaurando ${backupData.financasZenInvestments.length} investimentos...`);
        for (const [index, investment] of backupData.financasZenInvestments.entries()) {
          try {
            await tx.investment.upsert({
              where: { id: investment.id },
              create: {
                id: investment.id,
                name: investment.name || 'Investimento Importado',
                type: investment.type || 'renda_fixa',
                initialAmount: parseFloat(investment.initialAmount) || 0,
                currentAmount: parseFloat(investment.currentAmount) || 0,
                purchaseDate: new Date(investment.purchaseDate || Date.now()),
                userId: user.id
              },
              update: {
                name: investment.name,
                type: investment.type,
                initialAmount: parseFloat(investment.initialAmount) || 0,
                currentAmount: parseFloat(investment.currentAmount) || 0,
                purchaseDate: new Date(investment.purchaseDate)
              }
            });
            results.investments++;
            logProgress(index + 1, backupData.financasZenInvestments.length, 'Investimentos');
          } catch (error) {
            results.errors.push(`Investimento ${investment.name}: ${(error as Error).message}`);
          }
        }
        console.log(`  ✅ ${results.investments} investimentos restaurados`);
      }

      // 8. Viagens
      if (backupData.financasZenTravels?.length) {
        console.log(`✈️ Restaurando ${backupData.financasZenTravels.length} viagens...`);
        for (const [index, travel] of backupData.financasZenTravels.entries()) {
          try {
            await tx.travel.upsert({
              where: { id: travel.id },
              create: {
                id: travel.id,
                name: travel.name || 'Viagem Importada',
                destination: travel.destination || 'Destino não especificado',
                budget: parseFloat(travel.budget) || 0,
                spent: parseFloat(travel.spent) || 0,
                startDate: new Date(travel.startDate || Date.now()),
                endDate: new Date(travel.endDate || Date.now() + 7 * 24 * 60 * 60 * 1000),
                userId: user.id
              },
              update: {
                name: travel.name,
                destination: travel.destination,
                budget: parseFloat(travel.budget) || 0,
                spent: parseFloat(travel.spent) || 0,
                startDate: new Date(travel.startDate),
                endDate: new Date(travel.endDate)
              }
            });
            results.travels++;
            logProgress(index + 1, backupData.financasZenTravels.length, 'Viagens');
          } catch (error) {
            results.errors.push(`Viagem ${travel.name}: ${(error as Error).message}`);
          }
        }
        console.log(`  ✅ ${results.travels} viagens restauradas`);
      }

      // 9. Transações
      if (backupData.financasZenTransactions?.length) {
        console.log(`💰 Restaurando ${backupData.financasZenTransactions.length} transações...`);
        for (const [index, transaction] of backupData.financasZenTransactions.entries()) {
          try {
            await tx.transaction.upsert({
              where: { id: transaction.id },
              create: {
                id: transaction.id,
                description: transaction.description || 'Transação Importada',
                amount: parseFloat(transaction.amount) || 0,
                type: transaction.type || 'expense',
                date: new Date(transaction.date || Date.now()),
                status: transaction.status === 'paid' ? 'completed' : (transaction.status || 'completed'),
                bankAccountId: transaction.bankAccountId || null,
                creditCardId: transaction.creditCardId || null,
                categoryId: transaction.categoryId || null,
                userId: user.id
              },
              update: {
                description: transaction.description,
                amount: parseFloat(transaction.amount) || 0,
                type: transaction.type,
                date: new Date(transaction.date),
                status: transaction.status === 'paid' ? 'completed' : transaction.status,
                bankAccountId: transaction.bankAccountId,
                creditCardId: transaction.creditCardId,
                categoryId: transaction.categoryId
              }
            });
            results.transactions++;
            logProgress(index + 1, backupData.financasZenTransactions.length, 'Transações');
          } catch (error) {
            results.errors.push(`Transação ${transaction.description}: ${(error as Error).message}`);
          }
        }
        console.log(`  ✅ ${results.transactions} transações restauradas`);
      }

      // 10. Previsões (forecast items) - O MAIS IMPORTANTE com 332 itens
      if (backupData.financasZenForecastItems?.length) {
        console.log(`📊 Restaurando ${backupData.financasZenForecastItems.length} previsões financeiras...`);
        console.log('   ⏳ Este processo pode levar alguns minutos...');
        
        for (const [index, forecast] of backupData.financasZenForecastItems.entries()) {
          try {
            await tx.forecastItem.upsert({
              where: { id: forecast.id },
              create: {
                id: forecast.id,
                description: forecast.description || 'Previsão Importada',
                amount: parseFloat(forecast.amount) || 0,
                type: forecast.type || 'expense',
                category: forecast.category || 'Importado',
                date: new Date(forecast.date || Date.now()),
                dueDate: forecast.dueDate ? new Date(forecast.dueDate) : null,
                creditCardId: forecast.creditCardId || null,
                bankAccountId: forecast.bankAccountId || null,
                explicitBankName: forecast.explicitBankName || null,
                isFixed: forecast.isFixed || false,
                installmentId: forecast.installmentId || null,
                currentInstallment: forecast.currentInstallment || null,
                totalInstallments: forecast.totalInstallments || null,
                userId: user.id
              },
              update: {
                description: forecast.description,
                amount: parseFloat(forecast.amount) || 0,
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
            logProgress(index + 1, backupData.financasZenForecastItems.length, 'Previsões');
          } catch (error) {
            results.errors.push(`Previsão ${forecast.description}: ${(error as Error).message}`);
          }
        }
        console.log(`  ✅ ${results.forecastItems} previsões financeiras restauradas`);
      }

      // 11. Despesas de veículos (por último - depende de veículos)
      if (backupData.financasZenVehicleExpenses?.length) {
        console.log(`⛽ Restaurando ${backupData.financasZenVehicleExpenses.length} despesas de veículos...`);
        for (const [index, expense] of backupData.financasZenVehicleExpenses.entries()) {
          try {
            // Verificar se o veículo existe
            const vehicleExists = await tx.vehicle.findUnique({
              where: { id: expense.vehicleId }
            });

            if (!vehicleExists) {
              results.errors.push(`Despesa ${expense.description}: Veículo ${expense.vehicleId} não encontrado`);
              continue;
            }

            await tx.vehicleExpense.upsert({
              where: { id: expense.id },
              create: {
                id: expense.id,
                description: expense.description || 'Despesa Importada',
                amount: parseFloat(expense.amount) || 0,
                type: expense.type || 'fuel',
                date: new Date(expense.date || Date.now()),
                odometer: expense.odometer ? parseInt(expense.odometer) : null,
                fuelType: expense.fuelType || null,
                quantity: expense.quantity ? parseFloat(expense.quantity) : null,
                pricePerLiter: expense.pricePerLiter ? parseFloat(expense.pricePerLiter) : null,
                vehicleId: expense.vehicleId,
                userId: user.id
              },
              update: {
                description: expense.description,
                amount: parseFloat(expense.amount) || 0,
                type: expense.type,
                date: new Date(expense.date),
                odometer: expense.odometer ? parseInt(expense.odometer) : null,
                fuelType: expense.fuelType,
                quantity: expense.quantity ? parseFloat(expense.quantity) : null,
                pricePerLiter: expense.pricePerLiter ? parseFloat(expense.pricePerLiter) : null
              }
            });
            results.vehicleExpenses++;
            logProgress(index + 1, backupData.financasZenVehicleExpenses.length, 'Despesas');
          } catch (error) {
            results.errors.push(`Despesa ${expense.description}: ${(error as Error).message}`);
          }
        }
        console.log(`  ✅ ${results.vehicleExpenses} despesas de veículos restauradas`);
      }

      return results;
    }, {
      timeout: 300000 // 5 minutos de timeout para grandes volumes
    });

    const endTime = Date.now();
    const duration = Math.round((endTime - startTime) / 1000);

    console.log('');
    console.log('🎉 RESTAURAÇÃO CONCLUÍDA COM SUCESSO!');
    console.log('');
    console.log('📊 Resumo final:');
    console.log(`  🏷️ Categorias: ${results.categories}`);
    console.log(`  🏦 Contas bancárias: ${results.bankAccounts}`);
    console.log(`  💳 Cartões de crédito: ${results.creditCards}`);
    console.log(`  🚗 Veículos: ${results.vehicles}`);
    console.log(`  🎯 Metas financeiras: ${results.financialGoals}`);
    console.log(`  🏠 Reformas: ${results.renovations}`);
    console.log(`  📈 Investimentos: ${results.investments}`);
    console.log(`  ✈️ Viagens: ${results.travels}`);
    console.log(`  💰 Transações: ${results.transactions}`);
    console.log(`  📊 Previsões: ${results.forecastItems}`);
    console.log(`  ⛽ Despesas de veículos: ${results.vehicleExpenses}`);
    console.log('');

    const totalRestored = Object.values(results).reduce((sum, val) => 
      typeof val === 'number' ? sum + val : sum, 0
    );

    console.log(`✅ Total restaurado: ${totalRestored} itens`);
    console.log(`⏱️ Tempo de execução: ${duration} segundos`);
    console.log(`👤 Usuário: ${user.email}`);

    if (results.errors.length > 0) {
      console.log('');
      console.log(`⚠️ ${results.errors.length} erros encontrados:`);
      results.errors.slice(0, 5).forEach(error => console.log(`  - ${error}`));
      if (results.errors.length > 5) {
        console.log(`  ... e mais ${results.errors.length - 5} erros`);
      }
    }

    console.log('');
    console.log('🔗 Próximos passos:');
    console.log('  1. Acesse o dashboard para verificar os dados');
    console.log('  2. Confirme se todas as previsões estão corretas');
    console.log('  3. Verifique os relacionamentos entre veículos e despesas');
    console.log('  4. Teste as funcionalidades principais');

  } catch (error) {
    console.error('❌ Erro crítico durante a restauração:', error);
    console.log('');
    console.log('🔧 Possíveis soluções:');
    console.log('  1. Verifique se o arquivo JSON está bem formatado');
    console.log('  2. Confirme se o banco de dados está acessível');
    console.log('  3. Tente novamente com um subconjunto dos dados');
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

function getEmoji(key: string): string {
  const emojis: Record<string, string> = {
    vehicles: '🚗',
    forecastItems: '📊',
    vehicleExpenses: '⛽',
    financialGoals: '🎯',
    renovations: '🏠',
    bankAccounts: '🏦',
    creditCards: '💳',
    transactions: '💰',
    categories: '🏷️',
    investments: '📈',
    travels: '✈️'
  };
  return emojis[key] || '📄';
}

function getLabel(key: string): string {
  const labels: Record<string, string> = {
    vehicles: 'Veículos',
    forecastItems: 'Previsões',
    vehicleExpenses: 'Despesas de veículos',
    financialGoals: 'Metas financeiras',
    renovations: 'Reformas',
    bankAccounts: 'Contas bancárias',
    creditCards: 'Cartões de crédito',
    transactions: 'Transações',
    categories: 'Categorias',
    investments: 'Investimentos',
    travels: 'Viagens'
  };
  return labels[key] || key;
}

main().catch(console.error);