#!/usr/bin/env npx tsx

/**
 * Script para restaurar o backup mais completo da pasta Backup
 */

import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';

const prisma = new PrismaClient();
const USER_EMAIL = 'chorstconsult@gmail.com';
const BACKUP_PATH = 'Backup/financas-zen-backup-2026-01-20.json';

async function restoreBackupCompleto() {
  console.log('🔄 RESTAURANDO BACKUP MAIS COMPLETO DA PASTA BACKUP\n');

  try {
    // 1. Verificar se o backup existe
    if (!fs.existsSync(BACKUP_PATH)) {
      throw new Error(`Backup não encontrado: ${BACKUP_PATH}`);
    }

    console.log(`📁 Carregando backup: ${BACKUP_PATH}`);
    const backupContent = fs.readFileSync(BACKUP_PATH, 'utf8');
    const backupData = JSON.parse(backupContent);

    // 2. Verificar metadados
    console.log('📊 Metadados do backup:');
    console.log(`   - Data de exportação: ${backupData.metadata?.exportDate}`);
    console.log(`   - Usuário: ${backupData.metadata?.userEmail}`);
    console.log(`   - Versão: ${backupData.metadata?.version}`);

    // 3. Verificar estatísticas
    console.log('\n📈 Estatísticas do backup:');
    if (backupData.stats) {
      Object.entries(backupData.stats).forEach(([key, value]) => {
        console.log(`   - ${key}: ${value}`);
      });
    }

    // 4. Garantir que o usuário existe
    let user = await prisma.user.findUnique({
      where: { email: USER_EMAIL }
    });

    if (!user) {
      console.log('\n👤 Criando usuário...');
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
      console.log(`\n👤 Usuário encontrado: ${user.name} (${user.email})`);
    }

    const results = {
      bankAccounts: 0,
      creditCards: 0,
      vehicles: 0,
      forecastItems: 0,
      transactions: 0,
      vehicleExpenses: 0,
      customCategories: 0,
      errors: [] as string[]
    };

    // 5. Limpar dados existentes do usuário
    console.log('\n🧹 Limpando dados existentes...');
    await prisma.vehicleExpense.deleteMany({ where: { userId: user.id } });
    await prisma.forecastItem.deleteMany({ where: { userId: user.id } });
    await prisma.transaction.deleteMany({ where: { userId: user.id } });
    await prisma.vehicle.deleteMany({ where: { userId: user.id } });
    await prisma.creditCard.deleteMany({ where: { userId: user.id } });
    await prisma.bankAccount.deleteMany({ where: { userId: user.id } });
    await prisma.category.deleteMany({ where: { userId: user.id } });
    console.log('✅ Dados limpos');

    // 6. Importar categorias customizadas
    if (backupData.customCategories && backupData.customCategories.length > 0) {
      console.log('\n📂 Importando categorias customizadas...');
      
      for (const category of backupData.customCategories) {
        try {
          await prisma.category.create({
            data: {
              userId: user.id,
              name: category.name,
              type: category.type,
              color: category.color || '#3b82f6',
              icon: category.icon || 'HelpCircle'
            }
          });
          results.customCategories++;
        } catch (error) {
          results.errors.push(`Erro ao importar categoria ${category.name}: ${error}`);
        }
      }
      console.log(`✅ ${results.customCategories} categorias importadas`);
    }

    // 7. Importar contas bancárias
    if (backupData.bankAccounts && backupData.bankAccounts.length > 0) {
      console.log('\n🏦 Importando contas bancárias...');
      
      for (const account of backupData.bankAccounts) {
        try {
          await prisma.bankAccount.create({
            data: {
              userId: user.id,
              name: account.name,
              accountNumber: account.accountNumber,
              agency: account.agency || '0000',
              balance: parseFloat(account.balance) || 0,
              accountType: account.accountType === 'checking' ? 'corrente' : 
                          account.accountType === 'savings' ? 'poupança' : 
                          account.accountType || 'corrente',
              accountLimit: parseFloat(account.accountLimit) || 0,
              logoKey: account.logoKey,
              photoUrl: account.photoUrl
            }
          });
          results.bankAccounts++;
        } catch (error) {
          results.errors.push(`Erro ao importar conta ${account.name}: ${error}`);
        }
      }
      console.log(`✅ ${results.bankAccounts} contas bancárias importadas`);
    }

    // 8. Importar cartões de crédito
    if (backupData.creditCards && backupData.creditCards.length > 0) {
      console.log('\n💳 Importando cartões de crédito...');
      
      for (const card of backupData.creditCards) {
        try {
          await prisma.creditCard.create({
            data: {
              userId: user.id,
              name: card.name,
              cardNumber: card.cardNumber,
              limit: parseFloat(card.limit) || 0,
              currentBalance: parseFloat(card.currentBalance) || 0,
              dueDay: parseInt(card.dueDay) || 10,
              closingDay: parseInt(card.closingDay) || 5,
              logoKey: card.logoKey,
              photoUrl: card.photoUrl
            }
          });
          results.creditCards++;
        } catch (error) {
          results.errors.push(`Erro ao importar cartão ${card.name}: ${error}`);
        }
      }
      console.log(`✅ ${results.creditCards} cartões de crédito importados`);
    }

    // 9. Importar veículos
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
              plate: vehicle.plate,
              purchaseOdometer: vehicle.purchaseOdometer ? parseInt(vehicle.purchaseOdometer) : null,
              photoUrl: vehicle.photoUrl,
              logoKey: vehicle.logoKey
            }
          });
          results.vehicles++;
        } catch (error) {
          results.errors.push(`Erro ao importar veículo ${vehicle.name}: ${error}`);
        }
      }
      console.log(`✅ ${results.vehicles} veículos importados`);
    }

    // 10. Importar previsões financeiras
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
              isFixed: forecast.isFixed || false,
              creditCardId: forecast.creditCardId || null,
              explicitBankName: forecast.explicitBankName || null,
              bankAccountId: forecast.bankAccountId || null,
              installmentId: forecast.installmentId || null,
              currentInstallment: forecast.currentInstallment ? parseInt(forecast.currentInstallment) : null,
              totalInstallments: forecast.totalInstallments ? parseInt(forecast.totalInstallments) : null
            }
          });
          results.forecastItems++;
        } catch (error) {
          results.errors.push(`Erro ao importar previsão ${forecast.description}: ${error}`);
        }
      }
      console.log(`✅ ${results.forecastItems} previsões importadas`);
    }

    // 11. Importar transações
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

    // 12. Importar despesas de veículos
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
                odometer: expense.odometer ? parseInt(expense.odometer) : null,
                fuelType: expense.fuelType || null,
                quantity: expense.quantity ? parseFloat(expense.quantity) : null,
                pricePerLiter: expense.pricePerLiter ? parseFloat(expense.pricePerLiter) : null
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

    // 13. Resumo final
    const total = results.bankAccounts + results.creditCards + results.vehicles + 
                  results.forecastItems + results.transactions + results.vehicleExpenses + 
                  results.customCategories;

    console.log('\n🎉 RESTAURAÇÃO DO BACKUP COMPLETO FINALIZADA!');
    console.log('\n📊 RESUMO:');
    console.log(`   🏦 Contas bancárias: ${results.bankAccounts}`);
    console.log(`   💳 Cartões de crédito: ${results.creditCards}`);
    console.log(`   🚗 Veículos: ${results.vehicles}`);
    console.log(`   📊 Previsões: ${results.forecastItems}`);
    console.log(`   💰 Transações: ${results.transactions}`);
    console.log(`   ⛽ Despesas de veículos: ${results.vehicleExpenses}`);
    console.log(`   📂 Categorias: ${results.customCategories}`);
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
  restoreBackupCompleto()
    .then((results) => {
      console.log('\n✅ Restauração do backup completo concluída!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n❌ Falha na restauração:', error);
      process.exit(1);
    });
}

export { restoreBackupCompleto };