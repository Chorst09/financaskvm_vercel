import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';

const prisma = new PrismaClient();

async function resetAndRestore() {
  try {
    console.log('🔄 RESET E RESTAURAÇÃO LIMPA\n');
    console.log('='.repeat(60) + '\n');
    
    const user = await prisma.user.findUnique({
      where: { email: 'chorstconsult@gmail.com' }
    });
    
    if (!user) {
      console.log('❌ Usuário não encontrado!');
      return;
    }
    
    console.log(`✅ Usuário: ${user.email}\n`);
    
    // Limpar TODOS os dados do usuário (exceto contas e cartões)
    console.log('🧹 Limpando dados antigos...');
    await prisma.transaction.deleteMany({ where: { userId: user.id } });
    await prisma.vehicleExpense.deleteMany({ where: { userId: user.id } });
    await prisma.vehicle.deleteMany({ where: { userId: user.id } });
    await prisma.forecastItem.deleteMany({ where: { userId: user.id } });
    await prisma.financialGoal.deleteMany({ where: { userId: user.id } });
    console.log('  ✅ Dados limpos\n');
    
    // Carregar backup
    const backupPath = path.join(process.cwd(), 'public', 'Backup', 'export-production-2026-01-22T15-17-09-776Z.json');
    const backup = JSON.parse(fs.readFileSync(backupPath, 'utf-8'));
    
    console.log('📥 Backup carregado:');
    console.log(`  Transações: ${backup.transactions?.length || 0}`);
    console.log(`  Veículos: ${backup.vehicles?.length || 0}`);
    console.log(`  Despesas: ${backup.vehicleExpenses?.length || 0}`);
    console.log(`  Previsões: ${backup.forecastItems?.length || 0}`);
    console.log(`  Metas: ${backup.financialGoals?.length || 0}\n`);
    
    // Restaurar Transações
    console.log('💰 Restaurando transações...');
    for (const t of backup.transactions || []) {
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
    }
    console.log(`  ✅ ${backup.transactions?.length || 0} transações\n`);
    
    // Restaurar Veículos
    console.log('🚗 Restaurando veículos...');
    for (const v of backup.vehicles || []) {
      await prisma.vehicle.create({
        data: {
          userId: user.id,
          familyId: null,
          name: v.name,
          licensePlate: v.plate || 'SEM-PLACA',
          plate: v.plate,
          brand: v.brand || 'Não informado',
          model: v.model || 'Não informado',
          year: v.year || 2020,
          color: v.color,
          purchaseOdometer: v.purchaseOdometer,
        }
      });
    }
    console.log(`  ✅ ${backup.vehicles?.length || 0} veículos\n`);
    
    // Restaurar Despesas
    const vehicles = await prisma.vehicle.findMany({ where: { userId: user.id } });
    if (vehicles.length > 0 && backup.vehicleExpenses) {
      console.log('⛽ Restaurando despesas...');
      for (const e of backup.vehicleExpenses) {
        await prisma.vehicleExpense.create({
          data: {
            userId: user.id,
            familyId: null,
            vehicleId: vehicles[0].id,
            description: e.description || 'Despesa',
            amount: parseFloat(e.amount),
            date: new Date(e.date),
            type: e.type || 'fuel',
            odometer: e.odometer ? parseInt(e.odometer) : null,
            quantity: e.liters ? parseFloat(e.liters) : null,
            pricePerLiter: e.pricePerLiter ? parseFloat(e.pricePerLiter) : null,
          }
        });
      }
      console.log(`  ✅ ${backup.vehicleExpenses.length} despesas\n`);
    }
    
    // Restaurar Previsões
    console.log('📊 Restaurando previsões...');
    for (const f of backup.forecastItems || []) {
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
        }
      });
    }
    console.log(`  ✅ ${backup.forecastItems?.length || 0} previsões\n`);
    
    // Restaurar Metas
    console.log('🎯 Restaurando metas...');
    for (const g of backup.financialGoals || []) {
      await prisma.financialGoal.create({
        data: {
          userId: user.id,
          familyId: null,
          name: g.name,
          targetAmount: parseFloat(g.targetAmount),
          currentAmount: parseFloat(g.currentAmount || 0),
          deadline: g.targetDate ? new Date(g.targetDate) : new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
          startDate: g.startDate ? new Date(g.startDate) : new Date(),
          category: g.category,
        }
      });
    }
    console.log(`  ✅ ${backup.financialGoals?.length || 0} metas\n`);
    
    console.log('='.repeat(60));
    console.log('\n✅ RESTAURAÇÃO LIMPA CONCLUÍDA!\n');
    
  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await prisma.$disconnect();
  }
}

resetAndRestore();
