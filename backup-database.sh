#!/bin/bash

# Script de Backup Automático do Banco de Dados
# Adicionar ao crontab para execução automática
# Exemplo: 0 2 * * * /root/financaskvm/backup-database.sh

set -e

# Configuração
BACKUP_DIR="/root/financaskvm/backups"
RETENTION_DAYS=30
TIMESTAMP=$(date +%Y%m%d-%H%M%S)
BACKUP_FILE="$BACKUP_DIR/backup-$TIMESTAMP.sql.gz"

# Cores
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

print_step() {
    echo -e "${GREEN}✓${NC} $1"
}

print_error() {
    echo -e "${RED}✗${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}⚠${NC} $1"
}

# Criar diretório de backup se não existir
mkdir -p $BACKUP_DIR

# Carregar variáveis de ambiente
if [ -f /root/financaskvm/.env.production ]; then
    set -a
    source /root/financaskvm/.env.production
    set +a
else
    print_error ".env.production não encontrado"
    exit 1
fi

# Extrair credenciais da DATABASE_URL
# Formato: postgresql://user:password@host:port/database?options
DB_URL=$DATABASE_URL

# Parse database URL
if [[ $DB_URL =~ postgresql://([^:]+):([^@]+)@([^:]+):([^/]+)/([^?]+) ]]; then
    DB_USER="${BASH_REMATCH[1]}"
    DB_PASSWORD="${BASH_REMATCH[2]}"
    DB_HOST="${BASH_REMATCH[3]}"
    DB_PORT="${BASH_REMATCH[4]}"
    DB_NAME="${BASH_REMATCH[5]}"
else
    print_error "Não foi possível fazer parse da DATABASE_URL"
    exit 1
fi

echo "📋 Iniciando backup do banco de dados..."
echo "  Host: $DB_HOST"
echo "  Database: $DB_NAME"
echo "  Arquivo: $BACKUP_FILE"
echo ""

# Executar backup
if PGPASSWORD=$DB_PASSWORD pg_dump \
    -U $DB_USER \
    -h $DB_HOST \
    -p $DB_PORT \
    $DB_NAME | gzip > $BACKUP_FILE; then
    
    BACKUP_SIZE=$(du -h $BACKUP_FILE | cut -f1)
    print_step "Backup realizado com sucesso"
    echo "  Tamanho: $BACKUP_SIZE"
else
    print_error "Falha ao realizar backup"
    exit 1
fi

# Verificar integridade do backup
echo ""
echo "🔍 Verificando integridade do backup..."

if gunzip -t $BACKUP_FILE 2>/dev/null; then
    print_step "Backup íntegro"
else
    print_error "Backup corrompido"
    rm -f $BACKUP_FILE
    exit 1
fi

# Limpar backups antigos
echo ""
echo "🧹 Limpando backups antigos (> $RETENTION_DAYS dias)..."

DELETED_COUNT=0
while IFS= read -r file; do
    rm -f "$file"
    ((DELETED_COUNT++))
done < <(find $BACKUP_DIR -name "backup-*.sql.gz" -mtime +$RETENTION_DAYS)

if [ $DELETED_COUNT -gt 0 ]; then
    print_step "$DELETED_COUNT backup(s) antigo(s) removido(s)"
else
    print_step "Nenhum backup antigo para remover"
fi

# Listar backups disponíveis
echo ""
echo "📦 Backups disponíveis:"
ls -lh $BACKUP_DIR/backup-*.sql.gz | tail -5 | awk '{print "  " $9 " (" $5 ")"}'

# Resumo
echo ""
echo "════════════════════════════════════════"
echo -e "${GREEN}✓ Backup concluído com sucesso!${NC}"
echo "════════════════════════════════════════"

# Log
echo "[$(date '+%Y-%m-%d %H:%M:%S')] Backup realizado: $BACKUP_FILE ($BACKUP_SIZE)" >> $BACKUP_DIR/backup.log

# Opcional: Enviar para armazenamento remoto
# Descomente e configure conforme necessário
# echo ""
# echo "☁️  Enviando para armazenamento remoto..."
# aws s3 cp $BACKUP_FILE s3://seu-bucket/backups/
# print_step "Backup enviado para S3"
