import { PrismaClient } from '@prisma/client';
import fs from 'fs';

const prisma = new PrismaClient();

async function fixVehicleExpenses() {
  try {
    console.log('🔧 Corrigindo despesas de veículos com campos calculados...');
    console.log('');
    
    const targetUserId = 'cml7bh5dm00009zkappdl1amc';
    
    // Ler o backup
    const backupPath = 'Backup/financas-zen-backup-2026-01-26.json';
    const backupData = JSON.parse(fs.readFileSync(backupPath, 'utf8'));
    
    console.log(`📁 Backup carregado: ${backupData.vehicleExpenses.length} despesas de veículos`);
    
    // Limpar despesas existentes do usuário
    console.log('🧹 Limpando despesas existentes...');
    await prisma.vehicleExpense.deleteMany({
      where: { userId: targetUserId }
    });
    
    // Ordenar despesas por data para calcular campos corretamente
    const sortedExpenses = backupData.vehicleExpenses.sort((a: any, b: any) => 
      new Date(a.date).getTime() - new Date(b.date).getTime()
    );
    
    console.log('📊 Processando despesas em ordem cronológica...');
    
    let previousOdometer = 0;
    let processedCount = 0;
    
    for (const expense of sortedExpenses) {
      try {
        // Calcular campos derivados
        const currentOdometer = expense.odometer || 0;
        const kmRodados = currentOdometer > previousOdometer ? currentOdometer - previousOdometer : 0;
        const quantity = expense.quantity || 0;
        const amount = expense.amount || 0;
        
        // Calcular eficiência
        const kmPerLiter = quantity > 0 && kmRodados > 0 ? kmRodados / quantity : 0;
        const pricePerKm = kmRodados > 0 ? amount / kmRodados : 0;
        
        // Preparar dados para inserção
        const expenseData = {
          userId: targetUserId,
          vehicleId: expense.vehicleId,
          description: expense.description,
          amount: amount,
          type: expense.type,
          date: new Date(expense.date),
          odometer: currentOdometer,
          fuelType: expense.fuelType,
          quantity: quantity,
          pricePerLiter: expense.pricePerLiter,
          station: expense.station,
          maintenanceType: expense.maintenanceType,
          familyId: null
        };
        
        // Inserir no banco
        const createdExpense = await prisma.vehicleExpense.create({
          data: expenseData
        });
        
        console.log(`✅ ${processedCount + 1}. ${expense.description}`);
        console.log(`   Data: ${new Date(expense.date).toISOString().split('T')[0]}`);
        console.log(`   Valor: R$ ${amount.toFixed(2)}`);
        console.log(`   Odômetro: ${currentOdometer} km`);
        console.log(`   Km Inicial: ${previousOdometer} km`);
        console.log(`   Km Final: ${currentOdometer} km`);
        console.log(`   Km Rodados: ${kmRodados} km`);
        console.log(`   Combustível: ${expense.fuelType || 'N/A'}`);
        console.log(`   Litros: ${quantity.toFixed(2)} L`);
        console.log(`   R$/Litro: R$ ${(expense.pricePerLiter || 0).toFixed(3)}`);
        console.log(`   Km/Litro: ${kmPerLiter.toFixed(2)} km/L`);
        console.log(`   R$/Km: R$ ${pricePerKm.toFixed(3)}`);
        console.log(`   Posto: ${expense.station || 'N/A'}`);
        console.log('');
        
        // Atualizar odômetro anterior para próxima iteração
        if (currentOdometer > 0) {
          previousOdometer = currentOdometer;
        }
        
        processedCount++;
        
      } catch (error) {
        console.error(`❌ Erro ao processar despesa ${expense.description}:`, error);
      }
    }
    
    console.log(`🎉 Processamento concluído: ${processedCount} despesas de veículos restauradas`);
    console.log('');
    
    // Verificar dados finais
    console.log('🔍 Verificando dados finais...');
    const finalExpenses = await prisma.vehicleExpense.findMany({
      where: { userId: targetUserId },
      orderBy: { date: 'desc' },
      take: 3
    });
    
    console.log(`📊 Verificação: ${finalExpenses.length} despesas mais recentes:`);
    finalExpenses.forEach((expense, index) => {
      console.log(`   ${index + 1}. ${expense.description} - R$ ${expense.amount.toFixed(2)}`);
      console.log(`      Odômetro: ${expense.odometer} km, Litros: ${expense.quantity?.toFixed(2) || 'N/A'} L`);
    });
    
  } catch (error) {
    console.error('❌ Erro durante a correção:', error);
  } finally {
    await prisma.$disconnect();
  }
}

fixVehicleExpenses();