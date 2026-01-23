import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';

const prisma = new PrismaClient();

async function restoreCompleteBackup() {
  try {
    console.log('🔄 RESTAURANDO BACKUP COMPLETO\n');
    console.log('='.repeat(60) + '\n');
    
    // Carregar backup
    const backupPath = path.join(process.cwd(), 'public', 'Backup', 'export-production-2026-01-22T15-17-09-776Z.json');
    const backup = JSON.parse(fs.readFileSync(backupPath, 'utf-8'));
    
    console.log('📥 Backup carregado:');
    console.log(`  Transações: ${backup.transactions?.length || 0}`);
    console.log(`  Veículos: ${backup.vehicles?.length || 0}`);
    console.log(`  Despesas de Veículos: ${backup.vehicleExpenses?.length || 0}`);
    console.log(`  Previsões: ${backup.forecastItems?.length || 0}`);
    console.log(`  Metas Financeiras: ${backup.financialGoals?.length || 0}`);
    console.log(`  Investimentos: ${backup.investments?.length || 0}\n`);
    
    const user = await prisma.user.findUnique({
      where: { email: 'chorstconsult@gmail.com' }
    });
    
    if (!user) {
      console.log('❌ Usuário não encontrado!');
      return;
    }
    
    console.log(`✅ Usuário: ${user.email}\n`);
    
    // Restaurar Transações
    if (backup.transactions && backup.transactions.length > 0) {
      console.log('💰 Restaurando transações...');
      let count = 0;
      for (const t of backup.transactions) {
        try {
          await prisma.transaction.create({
            data: {
              userId: user.id,
              familyId: null,
              description: t.description || 'Transação',
              amount: parseFloat(t.amount),
              date: new Date(t.date),
              type: t.type || 'expense',
              categoryId: null,
              bankAccountId: null,
              creditCardId: null,
              status: t.status || 'completed',
            }
          });
          count++;
        } catch (error: any) {
          console.log(`    ⚠️ ${error.message}`);
        }
      }
      console.log(`  ✅ ${count} transações restauradas\n`);
    }
    
    // Restaurar Veículos
    if (backup.vehicles && backup.vehicles.length > 0) {
      console.log('🚗 Restaurando veículos...');
      let count = 0;
      for (const v of backup.vehicles) {
        try {
          await prisma.vehicle.create({
            data: {
              userId: user.id,
              familyId: null,
              name: v.name,
              licensePlate: v.plate || v.licensePlate || 'SEM-PLACA',
              plate: v.plate || v.licensePlate,
              brand: v.brand || 'Não informado',
              model: v.model || 'Não informado',
              year: v.year || 2020,
              color: v.color || null,
              purchaseOdometer: v.purchaseOdometer || null,
              photoUrl: null,
              logoKey: null,
            }
          });
          count++;
        } catch (error: any) {
          console.log(`    ⚠️ ${error.message.substring(0, 100)}`);
        }
      }
      console.log(`  ✅ ${count} veículos restaurados\n`);
    }
    
    // Restaurar Despesas de Veículos
    if (backup.vehicleExpenses && backup.vehicleExpenses.length > 0) {
      console.log('⛽ Restaurando despesas de veículos...');
      
      // Primeiro, buscar os veículos criados
      const vehicles = await prisma.vehicle.findMany({
        where: { userId: user.id }
      });
      
      if (vehicles.length === 0) {
        console.log('  ⚠️ Nenhum veículo encontrado, pulando despesas\n');
      } else {
        const vehicleId = vehicles[0].id; // Usar o primeiro veículo
        let count = 0;
        
        for (const e of backup.vehicleExpenses) {
          try {
            await prisma.vehicleExpense.create({
              data: {
                userId: user.id,
                familyId: null,
                vehicleId: vehicleId,
                description: e.description || 'Despesa',
                amount: parseFloat(e.amount),
                date: new Date(e.date),
                type: e.type || 'fuel',
                odometer: e.odometer ? parseInt(e.odometer) : null,
                quantity: e.liters ? parseFloat(e.liters) : e.quantity ? parseFloat(e.quantity) : null,
                pricePerLiter: e.pricePerLiter ? parseFloat(e.pricePerLiter) : null,
                fuelType: e.fuelType || null,
                station: e.station || null,
                maintenanceType: e.maintenanceType || null,
              }
            });
            count++;
          } catch (error: any) {
            console.log(`    ⚠️ ${error.message.substring(0, 100)}`);
          }
        }
        console.log(`  ✅ ${count} despesas restauradas\n`);
      }
    }
    
    // Restaurar Previsões
    if (backup.forecastItems && backup.forecastItems.length > 0) {
      console.log('📊 Restaurando previsões...');
      let count = 0;
      for (const f of backup.forecastItems) {
        try {
          await prisma.forecastItem.create({
            data: {
              userId: user.id,
              familyId: null,
              description: f.description || 'Previsão',
              amount: parseFloat(f.amount),
              type: f.type || 'expense',
              category: f.category || 'Outros',
              date: f.date ? new Date(f.date) : new Date(),
              dueDate: f.dueDate ? new Date(f.dueDate) : null,
              creditCardId: null,
              bankAccountId: null,
              isFixed: f.isFixed ?? false,
            }
          });
          count++;
        } catch (error: any) {
          // Silenciar erros para não poluir o log
        }
      }
      console.log(`  ✅ ${count} previsões restauradas\n`);
    }
    
    // Restaurar Metas Financeiras
    if (backup.financialGoals && backup.financialGoals.length > 0) {
      console.log('🎯 Restaurando metas financeiras...');
      let count = 0;
      for (const g of backup.financialGoals) {
        try {
          await prisma.financialGoal.create({
            data: {
              userId: user.id,
              familyId: null,
              name: g.name,
              targetAmount: parseFloat(g.targetAmount),
              currentAmount: parseFloat(g.currentAmount || 0),
              deadline: g.targetDate ? new Date(g.targetDate) : g.deadline ? new Date(g.deadline) : new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
              startDate: g.startDate ? new Date(g.startDate) : new Date(),
              category: g.category || null,
            }
          });
          count++;
        } catch (error: any) {
          console.log(`    ⚠️ ${error.message.substring(0, 80)}`);
        }
      }
      console.log(`  ✅ ${count} metas restauradas\n`);
    }
    
    // Restaurar Investimentos
    if (backup.investments && backup.investments.length > 0) {
      console.log('📈 Restaurando investimentos...');
      let count = 0;
      for (const inv of backup.investments) {
        try {
          await prisma.investment.create({
            data: {
              userId: user.id,
              familyId: null,
              name: inv.name,
              type: inv.type,
              initialValue: parseFloat(inv.initialValue),
              currentValue: parseFloat(inv.currentValue),
              purchaseDate: new Date(inv.purchaseDate),
              institution: inv.institution || null,
            }
          });
          count++;
        } catch (error: any) {
          // Ignorar erros
        }
      }
      console.log(`  ✅ ${count} investimentos restaurados\n`);
    }
    
    console.log('='.repeat(60));
    console.log('\n✅ RESTAURAÇÃO COMPLETA!\n');
    
    // Verificar resultado
    const stats = {
      transactions: await prisma.transaction.count({ where: { userId: user.id } }),
      vehicles: await prisma.vehicle.count({ where: { userId: user.id } }),
      vehicleExpenses: await prisma.vehicleExpense.count({ where: { userId: user.id } }),
      forecastItems: await prisma.forecastItem.count({ where: { userId: user.id } }),
      financialGoals: await prisma.financialGoal.count({ where: { userId: user.id } }),
      investments: await prisma.investment.count({ where: { userId: user.id } }),
    };
    
    console.log('📊 DADOS ATUAIS NO BANCO:');
    console.log(`  Transações: ${stats.transactions}`);
    console.log(`  Veículos: ${stats.vehicles}`);
    console.log(`  Despesas de Veículos: ${stats.vehicleExpenses}`);
    console.log(`  Previsões: ${stats.forecastItems}`);
    console.log(`  Metas Financeiras: ${stats.financialGoals}`);
    console.log(`  Investimentos: ${stats.investments}\n`);
    
  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await prisma.$disconnect();
  }
}

restoreCompleteBackup();
