#!/bin/bash

# ============================================
# RESTAURAR BACKUP PARA PRODUÇÃO (via Node.js)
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

# Criar script Node.js para restauração
echo "📋 Step 2: Criando script de restauração..."

cat > /tmp/restore.js << 'NODE_SCRIPT'
const fs = require('fs');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function restore() {
  try {
    console.log('✅ Conectado ao banco de dados');
    console.log('');

    // Ler backup
    const backup = JSON.parse(fs.readFileSync('/tmp/backup.json', 'utf-8'));

    console.log('📊 Dados do backup:');
    console.log(`   Usuário: ${backup.metadata.userEmail}`);
    console.log(`   Data: ${backup.metadata.exportDate}`);
    console.log(`   Transações: ${backup.stats.transactions}`);
    console.log(`   Contas: ${backup.stats.bankAccounts}`);
    console.log(`   Cartões: ${backup.stats.creditCards}`);
    console.log('');

    // Obter usuário admin
    const user = await prisma.user.findUnique({
      where: { email: 'chorstconsult@gmail.com' }
    });

    if (!user) {
      console.log('❌ Usuário admin não encontrado');
      process.exit(1);
    }

    const adminId = user.id;
    console.log(`✅ Usuário encontrado: ${adminId}`);
    console.log('');

    // Restaurar transações
    if (backup.transactions && backup.transactions.length > 0) {
      console.log(`📋 Restaurando ${backup.transactions.length} transações...`);

      for (const trans of backup.transactions) {
        await prisma.transaction.upsert({
          where: { id: trans.id },
          update: {
            description: trans.description,
            amount: trans.amount,
            type: trans.type,
            date: new Date(trans.date),
            status: trans.status,
            updatedAt: new Date(trans.updatedAt)
          },
          create: {
            id: trans.id,
            userId: adminId,
            description: trans.description,
            amount: trans.amount,
            type: trans.type,
            date: new Date(trans.date),
            status: trans.status,
            categoryId: trans.categoryId,
            bankAccountId: trans.bankAccountId,
            creditCardId: trans.creditCardId,
            createdAt: new Date(trans.createdAt),
            updatedAt: new Date(trans.updatedAt),
            familyId: trans.familyId
          }
        });
      }

      console.log(`✅ ${backup.transactions.length} transações restauradas`);
    }

    // Restaurar contas bancárias
    if (backup.bankAccounts && backup.bankAccounts.length > 0) {
      console.log(`📋 Restaurando ${backup.bankAccounts.length} contas bancárias...`);

      for (const account of backup.bankAccounts) {
        await prisma.bankAccount.upsert({
          where: { id: account.id },
          update: {
            name: account.name,
            balance: account.balance,
            updatedAt: new Date(account.updatedAt)
          },
          create: {
            id: account.id,
            userId: adminId,
            name: account.name,
            accountNumber: account.accountNumber,
            agency: account.agency,
            balance: account.balance,
            accountLimit: account.accountLimit,
            accountType: account.accountType,
            createdAt: new Date(account.createdAt),
            updatedAt: new Date(account.updatedAt)
          }
        });
      }

      console.log(`✅ ${backup.bankAccounts.length} contas restauradas`);
    }

    // Restaurar cartões de crédito
    if (backup.creditCards && backup.creditCards.length > 0) {
      console.log(`📋 Restaurando ${backup.creditCards.length} cartões de crédito...`);

      for (const card of backup.creditCards) {
        await prisma.creditCard.upsert({
          where: { id: card.id },
          update: {
            name: card.name,
            limit: card.limit,
            updatedAt: new Date(card.updatedAt)
          },
          create: {
            id: card.id,
            userId: adminId,
            name: card.name,
            cardNumber: card.cardNumber,
            limit: card.limit,
            currentBalance: card.currentBalance,
            dueDay: card.dueDay,
            closingDay: card.closingDay,
            createdAt: new Date(card.createdAt),
            updatedAt: new Date(card.updatedAt)
          }
        });
      }

      console.log(`✅ ${backup.creditCards.length} cartões restaurados`);
    }

    // Restaurar categorias
    if (backup.categories && backup.categories.length > 0) {
      console.log(`📋 Restaurando ${backup.categories.length} categorias...`);

      for (const category of backup.categories) {
        await prisma.category.upsert({
          where: { id: category.id },
          update: {
            name: category.name,
            color: category.color,
            icon: category.icon,
            updatedAt: new Date(category.updatedAt)
          },
          create: {
            id: category.id,
            userId: adminId,
            name: category.name,
            color: category.color,
            icon: category.icon,
            createdAt: new Date(category.createdAt),
            updatedAt: new Date(category.updatedAt)
          }
        });
      }

      console.log(`✅ ${backup.categories.length} categorias restauradas`);
    }

    console.log('');
    console.log('═══════════════════════════════════════════════════════');
    console.log('✅ RESTAURAÇÃO COMPLETA COM SUCESSO!');
    console.log('═══════════════════════════════════════════════════════');
    console.log('');

    await prisma.$disconnect();
  } catch (error) {
    console.error(`❌ Erro: ${error.message}`);
    await prisma.$disconnect();
    process.exit(1);
  }
}

restore();
NODE_SCRIPT

echo "✅ Script criado"
echo ""

# Copiar script para o servidor
echo "📋 Step 3: Copiando script para o servidor..."
scp /tmp/restore.js "$SERVER:/tmp/restore.js"
echo "✅ Script copiado"
echo ""

# Executar restauração no servidor
echo "📋 Step 4: Executando restauração no servidor..."
ssh "$SERVER" "cd $APP_DIR && source .env.production && NODE_PATH=$APP_DIR/node_modules node /tmp/restore.js"
echo ""

# Limpar arquivos temporários
echo "📋 Step 5: Limpando arquivos temporários..."
ssh "$SERVER" "rm -f /tmp/backup.json /tmp/restore.js"
rm -f /tmp/restore.js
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
