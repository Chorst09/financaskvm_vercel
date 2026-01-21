const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function checkForecasts() {
  try {
    console.log('🔍 Verificando dados de previsões...\n');

    // Verificar usuários
    const users = await prisma.user.findMany({
      select: { id: true, name: true, email: true }
    });
    console.log(`👥 Usuários encontrados: ${users.length}`);
    users.forEach((user, index) => {
      console.log(`${index + 1}. ${user.name} (${user.email}) - ID: ${user.id}`);
    });

    console.log('\n🔮 Verificando previsões (ForecastItem)...');
    const forecasts = await prisma.forecastItem.findMany({
      include: { user: { select: { name: true, email: true } } }
    });
    console.log(`📊 Total de previsões: ${forecasts.length}`);
    
    if (forecasts.length > 0) {
      console.log('\n📋 Previsões encontradas:');
      forecasts.forEach((forecast, index) => {
        console.log(`${index + 1}. ${forecast.description} - ${forecast.type} - R$ ${forecast.amount} - Usuário: ${forecast.user.name}`);
      });
    }

    console.log('\n🚗 Verificando veículos...');
    const vehicles = await prisma.vehicle.findMany({
      include: { user: { select: { name: true, email: true } } }
    });
    console.log(`🚙 Total de veículos: ${vehicles.length}`);
    
    if (vehicles.length > 0) {
      console.log('\n🚗 Veículos encontrados:');
      vehicles.forEach((vehicle, index) => {
        console.log(`${index + 1}. ${vehicle.name} (${vehicle.brand} ${vehicle.model}) - Usuário: ${vehicle.user.name}`);
      });
    }

    // Verificar despesas de veículos
    console.log('\n⛽ Verificando despesas de veículos...');
    const vehicleExpenses = await prisma.vehicleExpense.findMany({
      include: { 
        user: { select: { name: true, email: true } },
        vehicle: { select: { name: true } }
      }
    });
    console.log(`💸 Total de despesas de veículos: ${vehicleExpenses.length}`);
    
    if (vehicleExpenses.length > 0) {
      console.log('\n💸 Despesas de veículos encontradas:');
      vehicleExpenses.forEach((expense, index) => {
        console.log(`${index + 1}. ${expense.description} - ${expense.type} - R$ ${expense.amount} - Veículo: ${expense.vehicle?.name} - Usuário: ${expense.user.name}`);
      });
    }

    // Verificar se existe a tabela ForecastItem
    console.log('\n🔍 Verificando estrutura da tabela ForecastItem...');
    try {
      const tableInfo = await prisma.$queryRaw`
        SELECT column_name, data_type, is_nullable 
        FROM information_schema.columns 
        WHERE table_name = 'ForecastItem' 
        ORDER BY ordinal_position;
      `;
      console.log('✅ Tabela ForecastItem existe com as seguintes colunas:');
      console.log(tableInfo);
    } catch (error) {
      console.log('❌ Erro ao verificar estrutura da tabela:', error.message);
    }
    
  } catch (error) {
    console.error('❌ Erro ao verificar dados:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkForecasts();