import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';

const prisma = new PrismaClient();

async function analyzeExpenses() {
  try {
    console.log('');
    console.log('═══════════════════════════════════════════════════════');
    console.log('🔍 ANÁLISE DETALHADA - DESPESAS DE VEÍCULOS');
    console.log('═══════════════════════════════════════════════════════');
    console.log('');

    // Ler backup
    const backup = JSON.parse(fs.readFileSync('/tmp/backup.json', 'utf-8'));

    console.log('📊 DADOS DO BACKUP:');
    console.log(`Total de despesas no backup: ${backup.vehicleExpenses.length}`);
    console.log('');

    // Analisar primeira despesa do backup
    const firstBackupExpense = backup.vehicleExpenses[0];
    console.log('📋 Primeira despesa do BACKUP:');
    console.log(JSON.stringify(firstBackupExpense, null, 2));
    console.log('');

    // Obter usuário
    const user = await prisma.user.findUnique({
      where: { email: 'chorstconsult@gmail.com' }
    });

    // Obter primeira despesa do banco
    const firstDbExpense = await prisma.vehicleExpense.findFirst({
      where: { userId: user?.id },
      orderBy: { date: 'desc' }
    });

    console.log('📋 Primeira despesa do BANCO DE DADOS:');
    console.log(JSON.stringify(firstDbExpense, null, 2));
    console.log('');

    // Comparar campos
    console.log('═══════════════════════════════════════════════════════');
    console.log('📊 COMPARAÇÃO DE CAMPOS');
    console.log('═══════════════════════════════════════════════════════');
    console.log('');

    const backupFields = Object.keys(firstBackupExpense).sort();
    const dbFields = Object.keys(firstDbExpense || {}).sort();

    console.log('Campos no BACKUP:');
    backupFields.forEach(field => {
      console.log(`  ✓ ${field}`);
    });
    console.log('');

    console.log('Campos no BANCO:');
    dbFields.forEach(field => {
      console.log(`  ✓ ${field}`);
    });
    console.log('');

    // Campos faltando
    const missingInDb = backupFields.filter(f => !dbFields.includes(f));
    const extraInDb = dbFields.filter(f => !backupFields.includes(f));

    if (missingInDb.length > 0) {
      console.log('❌ Campos no BACKUP mas NÃO no BANCO:');
      missingInDb.forEach(field => {
        console.log(`  - ${field}`);
      });
      console.log('');
    }

    if (extraInDb.length > 0) {
      console.log('⚠️  Campos no BANCO mas NÃO no BACKUP:');
      extraInDb.forEach(field => {
        console.log(`  - ${field}`);
      });
      console.log('');
    }

    // Verificar valores
    console.log('═══════════════════════════════════════════════════════');
    console.log('📊 VERIFICAÇÃO DE VALORES');
    console.log('═══════════════════════════════════════════════════════');
    console.log('');

    const fieldsToCheck = [
      'id', 'description', 'amount', 'type', 'date', 'odometer',
      'fuelType', 'quantity', 'pricePerLiter', 'station', 'maintenanceType'
    ];

    fieldsToCheck.forEach(field => {
      const backupValue = (firstBackupExpense as any)[field];
      const dbValue = (firstDbExpense as any)?.[field];
      const match = JSON.stringify(backupValue) === JSON.stringify(dbValue);
      const status = match ? '✅' : '❌';
      console.log(`${status} ${field}:`);
      console.log(`   Backup: ${JSON.stringify(backupValue)}`);
      console.log(`   Banco:  ${JSON.stringify(dbValue)}`);
      console.log('');
    });

    console.log('═══════════════════════════════════════════════════════');
    console.log('✅ ANÁLISE CONCLUÍDA');
    console.log('═══════════════════════════════════════════════════════');
    console.log('');

    await prisma.$disconnect();
  } catch (error) {
    console.error(`❌ Erro: ${error instanceof Error ? error.message : String(error)}`);
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  }
}

analyzeExpenses();
