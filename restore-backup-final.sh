#!/bin/bash

# ============================================
# RESTAURAR BACKUP PARA PRODUÇÃO (via tsx)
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

# Copiar script TypeScript para o servidor
echo "📋 Step 2: Copiando script de restauração..."
scp SCRIPTS/restore-backup-production.ts "$SERVER:$APP_DIR/restore-backup-production.ts"
echo "✅ Script copiado"
echo ""

# Executar restauração no servidor
echo "📋 Step 3: Executando restauração no servidor..."
ssh "$SERVER" "cd $APP_DIR && DATABASE_URL='postgresql://postgres:00Wab7mYk062ICGz0GFVKRD5D0sBj6vHiN41HGq5z6ONlEnlLVbI47lTpAwZKVt7@127.0.0.1:5432/postgres' npx tsx restore-backup-production.ts"
echo ""

# Limpar arquivos temporários
echo "📋 Step 4: Limpando arquivos temporários..."
ssh "$SERVER" "rm -f /tmp/backup.json $APP_DIR/restore-backup-production.ts"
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
