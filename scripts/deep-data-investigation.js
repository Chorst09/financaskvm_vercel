const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function deepInvestigation() {
  try {
    console.log('🔍 INVESTIGAÇÃO PROFUNDA DOS DADOS\n');

    // 1. Verificar TODAS as tabelas do banco
    console.log('📊 1. VERIFICANDO TODAS AS TABELAS DO BANCO:');
    
    const tables = await prisma.$queryRaw`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      ORDER BY table_name;
    `;
    
    console.log('Tabelas encontradas:', tables.map(t => t.table_name));

    // 2. Verificar se existe alguma tabela relacionada a veículos
    console.log('\n🚗 2. PROCURANDO TABELAS DE VEÍCULOS:');
    
    const vehicleTables = await prisma.$queryRaw`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND (table_name ILIKE '%vehicle%' OR table_name ILIKE '%car%' OR table_name ILIKE '%veiculo%')
      ORDER BY table_name;
    `;
    
    console.log('Tabelas de veículos:', vehicleTables);

    // 3. Verificar se existe alguma tabela relacionada a previsões
    console.log('\n🔮 3. PROCURANDO TABELAS DE PREVISÕES:');
    
    const forecastTables = await prisma.$queryRaw`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND (table_name ILIKE '%forecast%' OR table_name ILIKE '%previsao%' OR table_name ILIKE '%prediction%')
      ORDER BY table_name;
    `;
    
    console.log('Tabelas de previsões:', forecastTables);

    // 4. Verificar dados detalhados de cada usuário
    console.log('\n👥 4. DADOS DETALHADOS POR USUÁRIO:');
    
    const users = await prisma.user.findMany({
      include: {
        vehicles: true,
        transactions: true,
        bankAccounts: true,
        creditCards: true,
        categories: true,
        financialGoals: true,
        investments: true,
        travels: true,
        renovations: true
      }
    });

    users.forEach((user, index) => {
      console.log(`\n👤 Usuário ${index + 1}: ${user.name} (${user.email})`);
      console.log(`   🚗 Veículos: ${user.vehicles?.length || 0}`);
      console.log(`   💰 Transações: ${user.transactions?.length || 0}`);
      console.log(`   🏦 Contas: ${user.bankAccounts?.length || 0}`);
      console.log(`   💳 Cartões: ${user.creditCards?.length || 0}`);
      console.log(`   📂 Categorias: ${user.categories?.length || 0}`);
      console.log(`   🎯 Metas: ${user.financialGoals?.length || 0}`);
      console.log(`   📈 Investimentos: ${user.investments?.length || 0}`);
      console.log(`   ✈️ Viagens: ${user.travels?.length || 0}`);
      console.log(`   🔨 Reformas: ${user.renovations?.length || 0}`);
      
      if (user.vehicles && user.vehicles.length > 0) {
        console.log('   📋 Detalhes dos veículos:');
        user.vehicles.forEach((vehicle, vIndex) => {
          console.log(`      ${vIndex + 1}. ${vehicle.name} - ${vehicle.brand} ${vehicle.model} (${vehicle.year})`);
        });
      }
    });

    // 5. Verificar se há dados em outras tabelas que possam conter informações de veículos
    console.log('\n🔍 5. PROCURANDO DADOS EM OUTRAS TABELAS:');
    
    // Verificar transações que possam ser relacionadas a veículos
    const vehicleTransactions = await prisma.transaction.findMany({
      where: {
        OR: [
          { description: { contains: 'combustivel', mode: 'insensitive' } },
          { description: { contains: 'gasolina', mode: 'insensitive' } },
          { description: { contains: 'alcool', mode: 'insensitive' } },
          { description: { contains: 'etanol', mode: 'insensitive' } },
          { description: { contains: 'diesel', mode: 'insensitive' } },
          { description: { contains: 'posto', mode: 'insensitive' } },
          { description: { contains: 'abastec', mode: 'insensitive' } },
          { description: { contains: 'veiculo', mode: 'insensitive' } },
          { description: { contains: 'carro', mode: 'insensitive' } },
          { description: { contains: 'moto', mode: 'insensitive' } }
        ]
      },
      include: {
        user: { select: { name: true, email: true } }
      }
    });

    if (vehicleTransactions.length > 0) {
      console.log(`✅ Encontradas ${vehicleTransactions.length} transações relacionadas a veículos:`);
      vehicleTransactions.forEach((transaction, index) => {
        console.log(`   ${index + 1}. ${transaction.description} - R$ ${transaction.amount} - ${transaction.user.name}`);
      });
    } else {
      console.log('❌ Nenhuma transação relacionada a veículos encontrada');
    }

    // 6. Verificar se há backup no Google Drive (através de logs ou configurações)
    console.log('\n☁️ 6. VERIFICANDO CONFIGURAÇÕES DE BACKUP:');
    
    const usersWithGoogleDrive = await prisma.user.findMany({
      where: { googleDriveConnected: true },
      select: { name: true, email: true, googleDriveConnected: true }
    });

    if (usersWithGoogleDrive.length > 0) {
      console.log('✅ Usuários com Google Drive conectado:');
      usersWithGoogleDrive.forEach(user => {
        console.log(`   - ${user.name} (${user.email})`);
      });
    } else {
      console.log('❌ Nenhum usuário com Google Drive conectado');
    }

    // 7. Verificar estrutura completa do schema
    console.log('\n📋 7. ESTRUTURA COMPLETA DO SCHEMA:');
    
    const columns = await prisma.$queryRaw`
      SELECT table_name, column_name, data_type, is_nullable
      FROM information_schema.columns 
      WHERE table_schema = 'public' 
      AND table_name IN ('vehicles', 'Vehicle', 'forecast_items', 'ForecastItem', 'vehicle_expenses', 'VehicleExpense')
      ORDER BY table_name, ordinal_position;
    `;
    
    if (columns.length > 0) {
      console.log('✅ Colunas encontradas em tabelas de veículos/previsões:');
      console.log(columns);
    } else {
      console.log('❌ Nenhuma coluna encontrada em tabelas de veículos/previsões');
    }

    // 8. Verificar se há dados em formato JSON em alguma coluna
    console.log('\n🔍 8. PROCURANDO DADOS JSON EM COLUNAS:');
    
    const jsonColumns = await prisma.$queryRaw`
      SELECT table_name, column_name
      FROM information_schema.columns 
      WHERE table_schema = 'public' 
      AND (data_type = 'json' OR data_type = 'jsonb' OR data_type = 'text')
      ORDER BY table_name;
    `;
    
    console.log('Colunas que podem conter JSON:', jsonColumns);

  } catch (error) {
    console.error('❌ Erro na investigação:', error);
  } finally {
    await prisma.$disconnect();
  }
}

deepInvestigation();