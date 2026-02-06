import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function verifyVehicleExpenses() {
  try {
    console.log('');
    console.log('═══════════════════════════════════════════════════════');
    console.log('🔍 VERIFICANDO DESPESAS DE VEÍCULOS');
    console.log('═══════════════════════════════════════════════════════');
    console.log('');

    // Obter usuário admin
    const user = await prisma.user.findUnique({
      where: { email: 'chorstconsult@gmail.com' }
    });

    if (!user) {
      console.log('❌ Usuário não encontrado');
      process.exit(1);
    }

    // Contar despesas
    const expenseCount = await prisma.vehicleExpense.count({
      where: { userId: user.id }
    });

    console.log(`📊 Total de despesas: ${expenseCount}`);
    console.log('');

    // Listar despesas com todos os campos
    const expenses = await prisma.vehicleExpense.findMany({
      where: { userId: user.id },
      orderBy: { date: 'desc' },
      take: 10
    });

    console.log('📋 Primeiras 10 despesas com TODOS os campos:');
    console.log('');

    expenses.forEach((expense, idx) => {
      console.log(`${idx + 1}. ${expense.description}`);
      console.log(`   Data: ${expense.date.toLocaleDateString('pt-BR')}`);
      console.log(`   Tipo: ${expense.type}`);
      console.log(`   Valor: R$ ${expense.amount}`);
      console.log(`   Odômetro: ${expense.odometer} km`);
      console.log(`   Combustível: ${expense.quantity} L`);
      console.log(`   Preço/Litro: R$ ${expense.pricePerLiter?.toFixed(2)}`);
      console.log(`   Tipo de Combustível: ${expense.fuelType || '-'}`);
      console.log(`   Posto: ${expense.station || '-'}`);
      console.log(`   Tipo de Manutenção: ${expense.maintenanceType || '-'}`);
      console.log('');
    });

    // Verificar campos preenchidos
    console.log('═══════════════════════════════════════════════════════');
    console.log('✅ RESUMO DOS CAMPOS RESTAURADOS');
    console.log('═══════════════════════════════════════════════════════');
    console.log('');

    const withOdometer = expenses.filter(e => e.odometer).length;
    const withQuantity = expenses.filter(e => e.quantity).length;
    const withPrice = expenses.filter(e => e.pricePerLiter).length;
    const withFuelType = expenses.filter(e => e.fuelType).length;

    console.log(`✅ Odômetro (Km): ${withOdometer}/${expenses.length}`);
    console.log(`✅ Quantidade (Litros): ${withQuantity}/${expenses.length}`);
    console.log(`✅ Preço/Litro: ${withPrice}/${expenses.length}`);
    console.log(`✅ Tipo de Combustível: ${withFuelType}/${expenses.length}`);
    console.log('');

    console.log('═══════════════════════════════════════════════════════');
    console.log('✅ VERIFICAÇÃO CONCLUÍDA');
    console.log('═══════════════════════════════════════════════════════');
    console.log('');

    await prisma.$disconnect();
  } catch (error) {
    console.error(`❌ Erro: ${error instanceof Error ? error.message : String(error)}`);
    await prisma.$disconnect();
    process.exit(1);
  }
}

verifyVehicleExpenses();
