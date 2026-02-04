import { PrismaClient } from '@prisma/client';
import fs from 'fs';

const prisma = new PrismaClient();

async function runProductionFix() {
  try {
    console.log('🚀 Executando correção em produção...');
    console.log('🌍 Ambiente:', process.env.NODE_ENV);
    console.log('🔗 Database URL:', process.env.DATABASE_URL ? 'Configurada' : 'Não configurada');
    console.log('');
    
    // Verificar se o usuário existe
    const user = await prisma.user.findUnique({
      where: { email: 'chorstconsult@gmail.com' }
    });
    
    if (!user) {
      console.log('❌ Usuário chorstconsult@gmail.com não encontrado em produção!');
      console.log('   Execute primeiro o script de criação do usuário.');
      return;
    }
    
    console.log('✅ Usuário encontrado:', user.email, '(', user.id, ')');
    
    // Verificar despesas atuais
    const currentExpenses = await prisma.vehicleExpense.count({
      where: { userId: user.id }
    });
    
    console.log(`📊 Despesas atuais: ${currentExpenses}`);
    
    if (currentExpenses === 18) {
      console.log('✅ Despesas já estão corretas! Não é necessário executar novamente.');
      return;
    }
    
    // Ler o backup
    const backupPath = 'Backup/financas-zen-backup-2026-01-26.json';
    if (!fs.existsSync(backupPath)) {
      console.log('❌ Arquivo de backup não encontrado:', backupPath);
      return;
    }
    
    const backupData = JSON.parse(fs.readFileSync(backupPath, 'utf8'));
    console.log(`📁 Backup carregado: ${backupData.vehicleExpenses.length} despesas`);
    
    // Limpar despesas existentes
    console.log('🧹 Limpando despesas existentes...');
    await prisma.vehicleExpense.deleteMany({
      where: { userId: user.id }
    });
    
    // Ordenar por data
    const sortedExpenses = backupData.vehicleExpenses.sort((a: any, b: any) => 
      new Date(a.date).getTime() - new Date(b.date).getTime()
    );
    
    console.log('📊 Restaurando despesas...');
    let processedCount = 0;
    
    for (const expense of sortedExpenses) {
      try {
        const expenseData = {
          userId: user.id,
          vehicleId: expense.vehicleId,
          description: expense.description,
          amount: expense.amount,
          type: expense.type,
          date: new Date(expense.date),
          odometer: expense.odometer,
          fuelType: expense.fuelType,
          quantity: expense.quantity,
          pricePerLiter: expense.pricePerLiter,
          station: expense.station,
          maintenanceType: expense.maintenanceType,
          familyId: null
        };
        
        await prisma.vehicleExpense.create({
          data: expenseData
        });
        
        processedCount++;
        console.log(`✅ ${processedCount}. ${expense.description} - R$ ${expense.amount.toFixed(2)}`);
        
      } catch (error) {
        console.error(`❌ Erro ao processar ${expense.description}:`, error);
      }
    }
    
    console.log(`🎉 Correção concluída: ${processedCount} despesas restauradas`);
    
    // Verificar resultado final
    const finalCount = await prisma.vehicleExpense.count({
      where: { userId: user.id }
    });
    
    console.log(`📊 Verificação final: ${finalCount} despesas no banco`);
    
    if (finalCount === 18) {
      console.log('🎯 SUCESSO! Todas as despesas foram restauradas corretamente.');
    } else {
      console.log('⚠️ ATENÇÃO! Número de despesas não confere.');
    }
    
  } catch (error) {
    console.error('❌ Erro durante a correção:', error);
  } finally {
    await prisma.$disconnect();
  }
}

runProductionFix();