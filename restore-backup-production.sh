#!/bin/bash

# ============================================
# RESTAURAR BACKUP PARA PRODUÇÃO
# ============================================

set -e

echo ""
echo "═══════════════════════════════════════════════════════"
echo "📥 RESTAURAR BACKUP PARA PRODUÇÃO"
echo "═══════════════════════════════════════════════════════"
echo ""

BACKUP_FILE="Backup/financas-zen-backup-2026-02-05.json"
SERVER="root@72.60.195.200"
APP_DIR="/root/financaskvm"

echo "📋 Arquivo de backup: $BACKUP_FILE"
echo ""

# Verificar se o arquivo existe
if [ ! -f "$BACKUP_FILE" ]; then
    echo "❌ Arquivo de backup não encontrado: $BACKUP_FILE"
    exit 1
fi

echo "✅ Arquivo de backup encontrado"
echo ""

# Copiar backup para o servidor
echo "📋 Step 1: Copiando backup para o servidor..."
scp "$BACKUP_FILE" "$SERVER:/tmp/backup.json"
echo "✅ Backup copiado"
echo ""

# Criar script de restauração
echo "📋 Step 2: Criando script de restauração..."

cat > /tmp/restore-script.ts << 'RESTORE_SCRIPT'
import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';

const prisma = new PrismaClient();

async function restoreBackup() {
  try {
    console.log('📥 Iniciando restauração do backup...');
    console.log('');

    // Ler arquivo de backup
    const backupData = JSON.parse(fs.readFileSync('/tmp/backup.json', 'utf-8'));
    
    console.log('📊 Dados do backup:');
    console.log(`   Usuário: ${backupData.metadata.userEmail}`);
    console.log(`   Data: ${backupData.metadata.exportDate}`);
    console.log(`   Transações: ${backupData.stats.transactions}`);
    console.log(`   Contas: ${backupData.stats.bankAccounts}`);
    console.log(`   Cartões: ${backupData.stats.creditCards}`);
    console.log('');

    // Obter o usuário admin
    const adminUser = await prisma.user.findUnique({
      where: { email: 'chorstconsult@gmail.com' }
    });

    if (!adminUser) {
      throw new Error('Usuário admin não encontrado');
    }

    console.log(`✅ Usuário encontrado: ${adminUser.email}`);
    console.log('');

    // Restaurar transações
    if (backupData.transactions && backupData.transactions.length > 0) {
      console.log(`📋 Restaurando ${backupData.transactions.length} transações...`);
      
      for (const transaction of backupData.transactions) {
        await prisma.transaction.upsert({
          where: { id: transaction.id },
          update: transaction,
          create: {
            ...transaction,
            userId: adminUser.id,
            familyId: null
          }
        });
      }
      
      console.log(`✅ ${backupData.transactions.length} transações restauradas`);
    }

    // Restaurar contas bancárias
    if (backupData.bankAccounts && backupData.bankAccounts.length > 0) {
      console.log(`📋 Restaurando ${backupData.bankAccounts.length} contas bancárias...`);
      
      for (const account of backupData.bankAccounts) {
        await prisma.bankAccount.upsert({
          where: { id: account.id },
          update: account,
          create: {
            ...account,
            userId: adminUser.id
          }
        });
      }
      
      console.log(`✅ ${backupData.bankAccounts.length} contas restauradas`);
    }

    // Restaurar cartões de crédito
    if (backupData.creditCards && backupData.creditCards.length > 0) {
      console.log(`📋 Restaurando ${backupData.creditCards.length} cartões de crédito...`);
      
      for (const card of backupData.creditCards) {
        await prisma.creditCard.upsert({
          where: { id: card.id },
          update: card,
          create: {
            ...card,
            userId: adminUser.id
          }
        });
      }
      
      console.log(`✅ ${backupData.creditCards.length} cartões restaurados`);
    }

    // Restaurar categorias
    if (backupData.categories && backupData.categories.length > 0) {
      console.log(`📋 Restaurando ${backupData.categories.length} categorias...`);
      
      for (const category of backupData.categories) {
        await prisma.category.upsert({
          where: { id: category.id },
          update: category,
          create: {
            ...category,
            userId: adminUser.id
          }
        });
      }
      
      console.log(`✅ ${backupData.categories.length} categorias restauradas`);
    }

    // Restaurar previsões
    if (backupData.forecasts && backupData.forecasts.length > 0) {
      console.log(`📋 Restaurando ${backupData.forecasts.length} previsões...`);
      
      for (const forecast of backupData.forecasts) {
        await prisma.forecastItem.upsert({
          where: { id: forecast.id },
          update: forecast,
          create: {
            ...forecast,
            userId: adminUser.id
          }
        });
      }
      
      console.log(`✅ ${backupData.forecasts.length} previsões restauradas`);
    }

    // Restaurar veículos
    if (backupData.vehicles && backupData.vehicles.length > 0) {
      console.log(`📋 Restaurando ${backupData.vehicles.length} veículos...`);
      
      for (const vehicle of backupData.vehicles) {
        await prisma.vehicle.upsert({
          where: { id: vehicle.id },
          update: vehicle,
          create: {
            ...vehicle,
            userId: adminUser.id
          }
        });
      }
      
      console.log(`✅ ${backupData.vehicles.length} veículos restaurados`);
    }

    // Restaurar despesas de veículos
    if (backupData.vehicleExpenses && backupData.vehicleExpenses.length > 0) {
      console.log(`📋 Restaurando ${backupData.vehicleExpenses.length} despesas de veículos...`);
      
      for (const expense of backupData.vehicleExpenses) {
        await prisma.vehicleExpense.upsert({
          where: { id: expense.id },
          update: expense,
          create: {
            ...expense,
            userId: adminUser.id
          }
        });
      }
      
      console.log(`✅ ${backupData.vehicleExpenses.length} despesas restauradas`);
    }

    console.log('');
    console.log('═══════════════════════════════════════════════════════');
    console.log('✅ RESTAURAÇÃO COMPLETA COM SUCESSO!');
    console.log('═══════════════════════════════════════════════════════');
    console.log('');

  } catch (error) {
    console.error('❌ Erro ao restaurar backup:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

restoreBackup();
RESTORE_SCRIPT

echo "✅ Script criado"
echo ""

# Copiar script para o servidor
echo "📋 Step 3: Copiando script para o servidor..."
scp /tmp/restore-script.ts "$SERVER:/tmp/restore-script.ts"
echo "✅ Script copiado"
echo ""

# Executar restauração no servidor
echo "📋 Step 4: Executando restauração no servidor..."
ssh "$SERVER" << 'REMOTE_EXEC'
#!/bin/bash

set -e

cd /root/financaskvm

echo "Executando script de restauração..."
cd /root/financaskvm
DATABASE_URL="postgresql://postgres:00Wab7mYk062ICGz0GFVKRD5D0sBj6vHiN41HGq5z6ONlEnlLVbI47lTpAwZKVt7@127.0.0.1:5432/postgres" \
npx tsx /tmp/restore-script.ts

REMOTE_EXEC

echo ""
echo "✅ Restauração executada"
echo ""

# Limpar arquivos temporários
echo "📋 Step 5: Limpando arquivos temporários..."
ssh "$SERVER" "rm -f /tmp/backup.json /tmp/restore-script.ts"
rm -f /tmp/restore-script.ts
echo "✅ Limpeza concluída"
echo ""

echo "═══════════════════════════════════════════════════════"
echo "✅ BACKUP RESTAURADO COM SUCESSO!"
echo "═══════════════════════════════════════════════════════"
echo ""
echo "📝 Próximos passos:"
echo "   1. Acesse: http://financaskvm.72.60.195.200.sslip.io:3000/"
echo "   2. Faça login com: chorstconsult@gmail.com / Chorst@2025"
echo "   3. Verifique se os dados aparecem"
echo ""
