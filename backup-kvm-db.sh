#!/bin/bash

# Script para backup do banco de dados PostgreSQL do servidor KVM
# Salva o backup no servidor e faz download para a máquina local
# Execute: bash backup-kvm-db.sh

# Configurações
SERVER_IP="72.60.195.200"
SERVER_USER="root"
REMOTE_BACKUP_DIR="/var/www/financaskvm/backups"
LOCAL_BACKUP_DIR="./backups"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
FILENAME="financaskvm_backup_$TIMESTAMP.sql"

# Credenciais do Banco (Baseado no .env.production)
DB_HOST="10.0.1.7"
DB_USER="postgres"
DB_NAME="postgres"
DB_PASS="00Wab7mYk062ICGz0GFVKRD5D0sBj6vHiN41HGq5z6ONlEnlLVbI47lTpAwZKVt7"

echo "🚀 Iniciando processo de backup..."
echo "📍 Servidor: $SERVER_IP"
echo "📂 Arquivo: $FILENAME.gz"

# 1. Garantir que diretório local existe
mkdir -p "$LOCAL_BACKUP_DIR"

# 2. Executar backup no servidor remoto
echo "🔄 Conectando ao servidor para gerar dump..."
ssh $SERVER_USER@$SERVER_IP << EOF
    # Criar diretório se não existir
    mkdir -p $REMOTE_BACKUP_DIR

    # Exportar banco de dados
    echo "   Executando pg_dump..."
    export PGPASSWORD="$DB_PASS"
    
    # pg_dump com opções para garantir compatibilidade e limpeza
    # --clean: inclui comandos DROP antes de CREATE
    # --if-exists: usa IF EXISTS nos comandos DROP
    # --no-owner: não tenta definir dono dos objetos (evita erros de permissão na restauração)
    pg_dump -h $DB_HOST -U $DB_USER -d $DB_NAME --clean --if-exists --no-owner --no-acl > "$REMOTE_BACKUP_DIR/$FILENAME"

    # Verificar se o arquivo foi criado e tem conteúdo
    if [ -s "$REMOTE_BACKUP_DIR/$FILENAME" ]; then
        echo "   ✅ Dump gerado com sucesso."
        
        # Comprimir
        echo "   Comprimindo arquivo..."
        gzip -f "$REMOTE_BACKUP_DIR/$FILENAME"
    else
        echo "   ❌ Erro: Arquivo de backup vazio ou não criado."
        exit 1
    fi
    
    # Manter apenas os últimos 5 backups no servidor para economizar espaço
    echo "   Limpando backups antigos no servidor..."
    cd $REMOTE_BACKUP_DIR
    ls -t *.gz | tail -n +6 | xargs -r rm -- 2>/dev/null || true
EOF

# 3. Baixar o arquivo se o passo anterior foi bem sucedido
if [ $? -eq 0 ]; then
    echo "⬇️  Baixando backup para $LOCAL_BACKUP_DIR..."
    scp "$SERVER_USER@$SERVER_IP:$REMOTE_BACKUP_DIR/$FILENAME.gz" "$LOCAL_BACKUP_DIR/"
    
    if [ $? -eq 0 ]; then
        echo ""
        echo "✅ Backup concluído com sucesso!"
        echo "💾 Local: $LOCAL_BACKUP_DIR/$FILENAME.gz"
        ls -lh "$LOCAL_BACKUP_DIR/$FILENAME.gz"
    else
        echo "❌ Erro ao baixar o arquivo."
        exit 1
    fi
else
    echo "❌ Falha ao gerar backup no servidor."
    exit 1
fi