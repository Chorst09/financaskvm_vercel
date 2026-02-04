#!/bin/bash

# Script para migrar dados do ambiente atual para o servidor KVM
# Execute este script no servidor de destino após o deploy

set -e

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

log() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

info() {
    echo -e "${BLUE}[MIGRATE]${NC} $1"
}

# Verificar se está rodando como root
if [ "$EUID" -ne 0 ]; then
    error "Este script deve ser executado como root"
    exit 1
fi

APP_DIR="/var/www/financas-zen"
BACKUP_DIR="/root/backups"
DB_NAME="financas_zen"
DB_USER="financas_user"

info "🔄 Iniciando migração de dados..."

# Verificar se aplicação está instalada
if [ ! -d "$APP_DIR" ]; then
    error "Aplicação não encontrada em $APP_DIR"
    error "Execute primeiro o script deploy-app.sh"
    exit 1
fi

cd "$APP_DIR"

# Menu de opções de migração
echo ""
echo "Escolha o método de migração:"
echo "1) Importar backup SQL do PostgreSQL"
echo "2) Importar backup JSON da aplicação"
echo "3) Migrar do Neon Database (URL direta)"
echo "4) Restaurar backup local existente"
echo ""
read -p "Opção (1-4): " OPTION

case $OPTION in
    1)
        info "Migração via backup SQL do PostgreSQL"
        read -p "Caminho para o arquivo SQL: " SQL_FILE
        
        if [ ! -f "$SQL_FILE" ]; then
            error "Arquivo não encontrado: $SQL_FILE"
            exit 1
        fi
        
        log "Fazendo backup do banco atual..."
        pg_dump -U $DB_USER -h localhost $DB_NAME > "$BACKUP_DIR/pre_migration_$(date +%Y%m%d_%H%M%S).sql"
        
        log "Limpando banco de dados atual..."
        psql -U $DB_USER -h localhost -d $DB_NAME -c "DROP SCHEMA public CASCADE; CREATE SCHEMA public;"
        
        log "Importando dados..."
        psql -U $DB_USER -h localhost -d $DB_NAME < "$SQL_FILE"
        
        log "Executando migrações do Prisma..."
        npx prisma db push --force-reset
        ;;
        
    2)
        info "Migração via backup JSON da aplicação"
        read -p "Caminho para o arquivo JSON: " JSON_FILE
        
        if [ ! -f "$JSON_FILE" ]; then
            error "Arquivo não encontrado: $JSON_FILE"
            exit 1
        fi
        
        log "Fazendo backup do banco atual..."
        pg_dump -U $DB_USER -h localhost $DB_NAME > "$BACKUP_DIR/pre_migration_$(date +%Y%m%d_%H%M%S).sql"
        
        log "Importando backup JSON..."
        # Copiar arquivo para diretório da aplicação
        cp "$JSON_FILE" "$APP_DIR/backup-import.json"
        chown www-data:www-data "$APP_DIR/backup-import.json"
        
        # Executar script de importação
        npm run import-backup backup-import.json
        
        # Remover arquivo temporário
        rm -f "$APP_DIR/backup-import.json"
        ;;
        
    3)
        info "Migração do Neon Database"
        read -p "URL de conexão do Neon (DATABASE_URL): " NEON_URL
        
        if [ -z "$NEON_URL" ]; then
            error "URL não pode estar vazia"
            exit 1
        fi
        
        log "Fazendo backup do banco atual..."
        pg_dump -U $DB_USER -h localhost $DB_NAME > "$BACKUP_DIR/pre_migration_$(date +%Y%m%d_%H%M%S).sql"
        
        log "Exportando dados do Neon..."
        TEMP_DUMP="/tmp/neon_export_$(date +%Y%m%d_%H%M%S).sql"
        pg_dump "$NEON_URL" > "$TEMP_DUMP"
        
        log "Limpando banco local..."
        psql -U $DB_USER -h localhost -d $DB_NAME -c "DROP SCHEMA public CASCADE; CREATE SCHEMA public;"
        
        log "Importando dados do Neon..."
        psql -U $DB_USER -h localhost -d $DB_NAME < "$TEMP_DUMP"
        
        log "Executando migrações do Prisma..."
        npx prisma db push --force-reset
        
        # Limpar arquivo temporário
        rm -f "$TEMP_DUMP"
        ;;
        
    4)
        info "Restaurar backup local existente"
        echo "Backups disponíveis:"
        ls -la "$BACKUP_DIR"/*.sql* 2>/dev/null || echo "Nenhum backup encontrado"
        echo ""
        read -p "Nome do arquivo de backup: " BACKUP_FILE
        
        FULL_PATH="$BACKUP_DIR/$BACKUP_FILE"
        if [ ! -f "$FULL_PATH" ]; then
            error "Backup não encontrado: $FULL_PATH"
            exit 1
        fi
        
        log "Restaurando backup: $BACKUP_FILE"
        
        # Verificar se é arquivo comprimido
        if [[ "$BACKUP_FILE" == *.gz ]]; then
            log "Descomprimindo backup..."
            gunzip -c "$FULL_PATH" | psql -U $DB_USER -h localhost -d $DB_NAME
        else
            psql -U $DB_USER -h localhost -d $DB_NAME < "$FULL_PATH"
        fi
        ;;
        
    *)
        error "Opção inválida"
        exit 1
        ;;
esac

# Verificar integridade dos dados
log "Verificando integridade dos dados..."

# Contar registros principais
USERS_COUNT=$(psql -U $DB_USER -h localhost -d $DB_NAME -t -c "SELECT COUNT(*) FROM users;" | xargs)
TRANSACTIONS_COUNT=$(psql -U $DB_USER -h localhost -d $DB_NAME -t -c "SELECT COUNT(*) FROM transactions;" | xargs)
VEHICLES_COUNT=$(psql -U $DB_USER -h localhost -d $DB_NAME -t -c "SELECT COUNT(*) FROM vehicles;" | xargs)

log "Dados migrados:"
log "- Usuários: $USERS_COUNT"
log "- Transações: $TRANSACTIONS_COUNT"
log "- Veículos: $VEHICLES_COUNT"

# Verificar se há usuários
if [ "$USERS_COUNT" -eq 0 ]; then
    warn "Nenhum usuário encontrado. Criando usuário admin..."
    
    read -p "Email do admin: " ADMIN_EMAIL
    read -s -p "Senha do admin: " ADMIN_PASSWORD
    echo ""
    
    # Criar usuário admin usando script da aplicação
    cat > /tmp/create_admin.js << EOF
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

async function createAdmin() {
    const prisma = new PrismaClient();
    
    try {
        const hashedPassword = await bcrypt.hash('$ADMIN_PASSWORD', 12);
        
        const admin = await prisma.user.create({
            data: {
                email: '$ADMIN_EMAIL',
                name: 'Administrador',
                password: hashedPassword,
                role: 'admin',
                status: 'active',
                licenseStatus: 'premium',
                licenseExpiry: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000) // 1 ano
            }
        });
        
        console.log('Admin criado:', admin.email);
    } catch (error) {
        console.error('Erro ao criar admin:', error);
    } finally {
        await prisma.\$disconnect();
    }
}

createAdmin();
EOF

    node /tmp/create_admin.js
    rm -f /tmp/create_admin.js
fi

# Reiniciar aplicação para garantir que tudo está funcionando
log "Reiniciando aplicação..."
pm2 restart financas-zen

# Aguardar aplicação reiniciar
sleep 5

# Verificar se aplicação está rodando
if pm2 list | grep -q "online.*financas-zen"; then
    log "✅ Aplicação reiniciada com sucesso!"
else
    error "❌ Problema ao reiniciar aplicação"
    pm2 logs financas-zen --lines 20
fi

# Criar backup pós-migração
log "Criando backup pós-migração..."
POST_MIGRATION_BACKUP="$BACKUP_DIR/post_migration_$(date +%Y%m%d_%H%M%S).sql"
pg_dump -U $DB_USER -h localhost $DB_NAME > "$POST_MIGRATION_BACKUP"
gzip "$POST_MIGRATION_BACKUP"

info "✅ Migração concluída com sucesso!"
info ""
info "📊 Resumo da migração:"
info "- Usuários migrados: $USERS_COUNT"
info "- Transações migradas: $TRANSACTIONS_COUNT"
info "- Veículos migrados: $VEHICLES_COUNT"
info ""
info "💾 Backups criados:"
info "- Pré-migração: $BACKUP_DIR/pre_migration_*.sql"
info "- Pós-migração: $POST_MIGRATION_BACKUP.gz"
info ""
info "🔍 Próximos passos:"
info "1. Teste o login na aplicação"
info "2. Verifique se todos os dados estão corretos"
info "3. Teste as funcionalidades principais"
info "4. Configure monitoramento se necessário"
info ""
warn "⚠️  IMPORTANTE:"
warn "- Mantenha os backups em local seguro"
warn "- Teste todas as funcionalidades antes de usar em produção"
warn "- Configure alertas de monitoramento"