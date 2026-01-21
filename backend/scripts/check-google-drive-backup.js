const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function checkGoogleDriveBackup() {
  try {
    console.log('☁️ INVESTIGANDO BACKUP NO GOOGLE DRIVE\n');

    // Verificar usuário com Google Drive conectado
    const userWithGoogleDrive = await prisma.user.findFirst({
      where: { 
        email: 'chorstconsult@gmail.com',
        googleDriveConnected: true 
      }
    });

    if (userWithGoogleDrive) {
      console.log('✅ Usuário com Google Drive encontrado:');
      console.log(`   Nome: ${userWithGoogleDrive.name}`);
      console.log(`   Email: ${userWithGoogleDrive.email}`);
      console.log(`   Google Drive: ${userWithGoogleDrive.googleDriveConnected ? 'Conectado' : 'Desconectado'}`);
      console.log(`   ID: ${userWithGoogleDrive.id}`);
    }

    // Verificar se há dados específicos para este usuário
    console.log('\n🔍 DADOS ESPECÍFICOS DO USUÁRIO CARLOS HORST:');
    
    const carlosData = await prisma.user.findUnique({
      where: { email: 'chorstconsult@gmail.com' },
      include: {
        vehicles: true,
        transactions: {
          orderBy: { createdAt: 'desc' },
          take: 10
        },
        bankAccounts: true,
        creditCards: true,
        categories: true
      }
    });

    if (carlosData) {
      console.log(`\n👤 Dados de ${carlosData.name}:`);
      console.log(`   🚗 Veículos: ${carlosData.vehicles.length}`);
      console.log(`   💰 Transações: ${carlosData.transactions.length}`);
      console.log(`   🏦 Contas: ${carlosData.bankAccounts.length}`);
      console.log(`   💳 Cartões: ${carlosData.creditCards.length}`);
      console.log(`   📂 Categorias: ${carlosData.categories.length}`);

      if (carlosData.vehicles.length > 0) {
        console.log('\n🚗 VEÍCULOS ENCONTRADOS:');
        carlosData.vehicles.forEach((vehicle, index) => {
          console.log(`   ${index + 1}. ${vehicle.name} - ${vehicle.brand} ${vehicle.model} (${vehicle.year})`);
          console.log(`      Placa: ${vehicle.licensePlate}`);
          console.log(`      Criado: ${vehicle.createdAt}`);
        });
      }

      if (carlosData.transactions.length > 0) {
        console.log('\n💰 ÚLTIMAS TRANSAÇÕES:');
        carlosData.transactions.forEach((transaction, index) => {
          console.log(`   ${index + 1}. ${transaction.description} - R$ ${transaction.amount} (${transaction.type})`);
          console.log(`      Data: ${transaction.date}`);
        });
      }

      if (carlosData.bankAccounts.length > 0) {
        console.log('\n🏦 CONTAS BANCÁRIAS:');
        carlosData.bankAccounts.forEach((account, index) => {
          console.log(`   ${index + 1}. ${account.name} - ${account.accountType}`);
          console.log(`      Saldo: R$ ${account.balance}`);
        });
      }

      if (carlosData.creditCards.length > 0) {
        console.log('\n💳 CARTÕES DE CRÉDITO:');
        carlosData.creditCards.forEach((card, index) => {
          console.log(`   ${index + 1}. ${card.name}`);
          console.log(`      Limite: R$ ${card.limit}`);
          console.log(`      Saldo atual: R$ ${card.currentBalance}`);
        });
      }
    }

    // Verificar se há alguma estrutura de backup ou dados adicionais
    console.log('\n🔍 PROCURANDO ESTRUTURAS DE BACKUP:');
    
    // Verificar se há alguma tabela de backup ou log
    const backupTables = await prisma.$queryRaw`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND (table_name ILIKE '%backup%' OR table_name ILIKE '%log%' OR table_name ILIKE '%sync%')
      ORDER BY table_name;
    `;
    
    if (backupTables.length > 0) {
      console.log('✅ Tabelas de backup encontradas:', backupTables);
    } else {
      console.log('❌ Nenhuma tabela de backup encontrada');
    }

    // Verificar se há dados em formato diferente no schema atual
    console.log('\n🔍 VERIFICANDO SCHEMA ATUAL DA TABELA VEHICLES:');
    
    const vehicleSchema = await prisma.$queryRaw`
      SELECT column_name, data_type, is_nullable, column_default
      FROM information_schema.columns 
      WHERE table_schema = 'public' 
      AND table_name = 'vehicles'
      ORDER BY ordinal_position;
    `;
    
    console.log('Schema da tabela vehicles:', vehicleSchema);

    // Comparar com o schema esperado pela aplicação
    console.log('\n⚠️ COMPARAÇÃO COM SCHEMA ESPERADO:');
    console.log('Schema atual tem apenas campos básicos do Prisma schema');
    console.log('Schema esperado pela aplicação (localStorage) inclui:');
    console.log('   - plate (placa)');
    console.log('   - color (cor)');
    console.log('   - purchaseOdometer (odômetro de compra)');
    console.log('   - photoUrl (foto)');
    console.log('   - logoKey (logo)');

  } catch (error) {
    console.error('❌ Erro ao verificar Google Drive backup:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkGoogleDriveBackup();