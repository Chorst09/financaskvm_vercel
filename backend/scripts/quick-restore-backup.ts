#!/usr/bin/env tsx

/**
 * Script rápido para restaurar dados de backup
 * 
 * Este script aceita dados JSON diretamente como argumento ou de um arquivo
 * e restaura os dados no banco de dados para um usuário específico.
 * 
 * Uso: 
 *   npx tsx scripts/quick-restore-backup.ts <email-do-usuario> <arquivo-backup.json>
 *   ou
 *   npx tsx scripts/quick-restore-backup.ts <email-do-usuario> --json '<json-data>'
 */

import { readFileSync } from 'fs';
import { prisma } from '../src/lib/prisma';

async function main() {
  const args = process.argv.slice(2);
  
  if (args.length < 2) {
    console.log('❌ Uso:');
    console.log('  npx tsx scripts/quick-restore-backup.ts <email-do-usuario> <arquivo-backup.json>');
    console.log('  npx tsx scripts/quick-restore-backup.ts <email-do-usuario> --json \'<json-data>\'');
    console.log('');
    console.log('Exemplo:');
    console.log('  npx tsx scripts/quick-restore-backup.ts user@example.com ./backup.json');
    process.exit(1);
  }

  const [userEmail, dataSource] = args;

  try {
    console.log('🔍 Verificando usuário...');
    
    // Verificar se o usuário existe
    const user = await prisma.user.findUnique({
      where: { email: userEmail },
      select: { id: true, email: true, name: true, status: true }
    });

    if (!user) {
      console.error(`❌ Usuário não encontrado: ${userEmail}`);
      console.log('💡 Criando usuário automaticamente...');
      
      // Criar usuário se não existir
      const newUser = await prisma.user.create({
        data: {
          email: userEmail,
          name: userEmail.split('@')[0],
          status: 'active',
          licenseStatus: 'active',
          licenseExpiry: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000) // 1 ano
        }
      });
      
      console.log('✅ Usuário criado:', {
        id: newUser.id,
        email: newUser.email,
        name: newUser.name
      });
      
      // Usar o novo usuário
      user.id = newUser.id;
    } else {
      console.log('✅ Usuário encontrado:', {
        id: user.id,
        email: user.email,
        name: user.name,
        status: user.status
      });
    }

    console.log('📖 Lendo dados de backup...');
    
    // Ler dados de backup
    let backupData: any;
    try {
      if (dataSource === '--json') {
        // Dados JSON diretos do próximo argumento
        if (args.length < 3) {
          console.error('❌ JSON data não fornecido após --json');
          process.exit(1);
        }
        backupData = JSON.parse(args[2]);
      } else {
        // Ler de arquivo
        const fileContent = readFileSync(dataSource, 'utf-8');
        backupData = JSON.parse(fileContent);
      }
    } catch (error) {
      console.error('❌ Erro ao ler dados de backup:', error);
      process.exit(1);
    }

    console.log('📊 Estrutura do backup detectada:', {
      vehicles: backupData.financasZenVehicles?.length || 0,
      forecastItems: backupData.financasZenForecastItems?.length || 0,
      vehicleExpenses: backupData.financasZenVehicleExpenses?.length || 0,
      financialGoals: backupData.financasZenFinancialGoals?.length || 0,
      renovations: backupData.financasZenRenovations?.length || 0,
      metadata: backupData.metadata
    });

    console.log('💾 Iniciando restauração...');

    const results = {
      vehicles: 0,
      forecastItems: 0,
      vehicleExpenses: 0,
      financialGoals: 0,
      renovations: 0,
      errors: [] as string[]
    };

    // Restaurar em transação
    await prisma.$transaction(async (tx) => {
      
      // 1. Restaurar veículos
      if (backupData.financasZenVehicles?.length > 0) {
        console.log(`🚗 Restaurando ${backupData.financasZenVehicles.length} veículos...`);
        
        for (const vehicle of backupData.financasZenVehicles) {
          try {
            const vehicleData = {
              id: vehicle.id || `vehicle-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
              name: vehicle.name || 'Veículo Importado',
              brand: vehicle.brand || 'Toyota',
              model: vehicle.model || 'Rav4',
              year: parseInt(vehicle.year) || 2020,
              licensePlate: vehicle.licensePlate || vehicle.plate || `IMP-${Date.now()}`,
              plate: vehicle.plate || vehicle.licensePlate,
              color: vehicle.color || null,
              purchaseOdometer: vehicle.purchaseOdometer ? parseInt(vehicle.purchaseOdometer) : null,
              photoUrl: vehicle.photoUrl || null,
              userId: user.id
            };

            await tx.vehicle.upsert({
              where: { id: vehicleData.id },
              create: vehicleData,
              update: {
                name: vehicleData.name,
                brand: vehicleData.brand,
                model: vehicleData.model,
                year: vehicleData.year,
                color: vehicleData.color,
                purchaseOdometer: vehicleData.purchaseOdometer,
                photoUrl: vehicleData.photoUrl
              }
            });
            
            results.vehicles++;
            console.log(`  ✅ ${vehicle.name || 'Veículo'} restaurado`);
          } catch (error) {
            const errorMsg = `Veículo ${vehicle.name}: ${(error as Error).message}`;
            console.error(`  ❌ ${errorMsg}`);
            results.errors.push(errorMsg);
          }
        }
      }

      // 2. Restaurar metas financeiras
      if (backupData.financasZenFinancialGoals?.length > 0) {
        console.log(`🎯 Restaurando ${backupData.financasZenFinancialGoals.length} metas financeiras...`);
        
        for (const goal of backupData.financasZenFinancialGoals) {
          try {
            const goalData = {
              id: goal.id || `goal-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
              name: goal.name || 'Meta Importada',
              targetAmount: parseFloat(goal.targetAmount) || 0,
              currentAmount: parseFloat(goal.currentAmount) || 0,
              deadline: new Date(goal.deadline || goal.endDate || Date.now() + 365 * 24 * 60 * 60 * 1000),
              category: goal.category || null,
              userId: user.id
            };

            await tx.financialGoal.upsert({
              where: { id: goalData.id },
              create: goalData,
              update: {
                name: goalData.name,
                targetAmount: goalData.targetAmount,
                currentAmount: goalData.currentAmount,
                deadline: goalData.deadline,
                category: goalData.category
              }
            });
            
            results.financialGoals++;
            console.log(`  ✅ ${goal.name || 'Meta'} restaurada`);
          } catch (error) {
            const errorMsg = `Meta ${goal.name}: ${(error as Error).message}`;
            console.error(`  ❌ ${errorMsg}`);
            results.errors.push(errorMsg);
          }
        }
      }

      // 3. Restaurar reformas
      if (backupData.financasZenRenovations?.length > 0) {
        console.log(`🏠 Restaurando ${backupData.financasZenRenovations.length} reformas...`);
        
        for (const renovation of backupData.financasZenRenovations) {
          try {
            const renovationData = {
              id: renovation.id || `renovation-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
              name: renovation.name || 'Reforma Importada',
              description: renovation.description || null,
              budget: parseFloat(renovation.budget) || 0,
              spent: parseFloat(renovation.spent) || 0,
              status: renovation.status || 'planning',
              startDate: renovation.startDate ? new Date(renovation.startDate) : null,
              endDate: renovation.endDate ? new Date(renovation.endDate) : null,
              userId: user.id
            };

            await tx.renovation.upsert({
              where: { id: renovationData.id },
              create: renovationData,
              update: {
                name: renovationData.name,
                description: renovationData.description,
                budget: renovationData.budget,
                spent: renovationData.spent,
                status: renovationData.status,
                startDate: renovationData.startDate,
                endDate: renovationData.endDate
              }
            });
            
            results.renovations++;
            console.log(`  ✅ ${renovation.name || 'Reforma'} restaurada`);
          } catch (error) {
            const errorMsg = `Reforma ${renovation.name}: ${(error as Error).message}`;
            console.error(`  ❌ ${errorMsg}`);
            results.errors.push(errorMsg);
          }
        }
      }

      // 4. Restaurar previsões (forecast items)
      if (backupData.financasZenForecastItems?.length > 0) {
        console.log(`📊 Restaurando ${backupData.financasZenForecastItems.length} previsões...`);
        
        for (const forecast of backupData.financasZenForecastItems) {
          try {
            const forecastData = {
              id: forecast.id || `forecast-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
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
            };

            await tx.forecastItem.upsert({
              where: { id: forecastData.id },
              create: forecastData,
              update: {
                description: forecastData.description,
                amount: forecastData.amount,
                type: forecastData.type,
                category: forecastData.category,
                date: forecastData.date,
                dueDate: forecastData.dueDate,
                creditCardId: forecastData.creditCardId,
                bankAccountId: forecastData.bankAccountId,
                explicitBankName: forecastData.explicitBankName,
                isFixed: forecastData.isFixed,
                installmentId: forecastData.installmentId,
                currentInstallment: forecastData.currentInstallment,
                totalInstallments: forecastData.totalInstallments
              }
            });
            
            results.forecastItems++;
            
            // Log a cada 50 itens para não poluir o console
            if (results.forecastItems % 50 === 0) {
              console.log(`  📈 ${results.forecastItems} previsões processadas...`);
            }
          } catch (error) {
            const errorMsg = `Previsão ${forecast.description}: ${(error as Error).message}`;
            console.error(`  ❌ ${errorMsg}`);
            results.errors.push(errorMsg);
          }
        }
        console.log(`  ✅ Total de previsões restauradas: ${results.forecastItems}`);
      }

      // 5. Restaurar despesas de veículos
      if (backupData.financasZenVehicleExpenses?.length > 0) {
        console.log(`⛽ Restaurando ${backupData.financasZenVehicleExpenses.length} despesas de veículos...`);
        
        for (const expense of backupData.financasZenVehicleExpenses) {
          try {
            // Verificar se o veículo existe
            const vehicleExists = await tx.vehicle.findUnique({
              where: { id: expense.vehicleId }
            });

            if (!vehicleExists) {
              results.errors.push(`Despesa ${expense.description}: Veículo não encontrado`);
              continue;
            }

            const expenseData = {
              id: expense.id || `expense-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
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
            };

            await tx.vehicleExpense.upsert({
              where: { id: expenseData.id },
              create: expenseData,
              update: {
                description: expenseData.description,
                amount: expenseData.amount,
                type: expenseData.type,
                date: expenseData.date,
                odometer: expenseData.odometer,
                fuelType: expenseData.fuelType,
                quantity: expenseData.quantity,
                pricePerLiter: expenseData.pricePerLiter
              }
            });
            
            results.vehicleExpenses++;
            console.log(`  ✅ ${expense.description || 'Despesa'} restaurada`);
          } catch (error) {
            const errorMsg = `Despesa ${expense.description}: ${(error as Error).message}`;
            console.error(`  ❌ ${errorMsg}`);
            results.errors.push(errorMsg);
          }
        }
      }
    });

    console.log('✅ Restauração concluída!');
    console.log('📊 Resumo dos resultados:');
    console.log(`  🚗 Veículos: ${results.vehicles}`);
    console.log(`  🎯 Metas financeiras: ${results.financialGoals}`);
    console.log(`  🏠 Reformas: ${results.renovations}`);
    console.log(`  📊 Previsões: ${results.forecastItems}`);
    console.log(`  ⛽ Despesas de veículos: ${results.vehicleExpenses}`);
    console.log(`  ❌ Erros: ${results.errors.length}`);

    if (results.errors.length > 0) {
      console.log('\n⚠️ Erros encontrados:');
      results.errors.slice(0, 10).forEach(error => console.log(`  - ${error}`));
      if (results.errors.length > 10) {
        console.log(`  ... e mais ${results.errors.length - 10} erros`);
      }
    }

    const totalRestored = results.vehicles + results.financialGoals + results.renovations + results.forecastItems + results.vehicleExpenses;
    console.log(`\n🎉 Total de ${totalRestored} itens restaurados com sucesso para ${userEmail}!`);

  } catch (error) {
    console.error('❌ Erro durante a restauração:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch(console.error);