#!/bin/bash

# Script de manutenção para o servidor Finanças Zen
# Execute periodicamente para manter o sistema saudável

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
    echo -e "${BLUE}[MAINT]${NC} $1"
}

# Verificar se está rodando como root
if [ "$EUID" -ne 0 ]; then
    error "Este script deve ser executado como root"
    exit 1
fi

APP_DIR="/var/www/financas-zen"
BACKUP_DIR="/root/backups"
LOG_DIR="/var/log"

info "🔧 Iniciando manutenção do sistema..."

# Função para verificar espaço em disco
check_disk_space() {
    info "Verificando espaço em disco..."
    
    DISK_USAGE=$(df / | awk 'NR==2 {print $5}' | sed 's/%//')
    
    if [ "$DISK_USAGE" -gt 80 ]; then
        warn "Espaço em disco baixo: ${DISK_USAGE}% usado"
        
        # Limpar logs antigos
        log "Limpando logs antigos..."
        find /var/log -name "*.log" -mtime +30 -delete
        find /var/log -name "*.gz" -mtime +30 -delete
        
        # Limpar cache do npm
        npm cache clean --force
        
        # Limpar backups antigos (manter apenas 30 dias)
        find "$BACKUP_DIR" -name "*.sql*" -mtime +30 -delete
        
        log "Limpeza concluída"
    else
        log "Espaço em disco OK: ${DISK_USAGE}% usado"
    fi
}

# Função para verificar memória
check_memory() {
    info "Verificando uso de memória..."
    
    MEMORY_USAGE=$(free | awk 'NR==2{printf "%.0f", $3*100/$2}')
    
    if [ "$MEMORY_USAGE" -gt 85 ]; then
        warn "Uso de memória alto: ${MEMORY_USAGE}%"
        
        # Reiniciar aplicação se necessário
        log "Reiniciando aplicação para liberar memória..."
        pm2 restart financas-zen
        
        # Limpar cache do sistema
        sync && echo 3 > /proc/sys/vm/drop_caches
        
    else
        log "Uso de memória OK: ${MEMORY_USAGE}%"
    fi
}

# Função para verificar serviços
check_services() {
    info "Verificando status dos serviços..."
    
    services=("nginx" "postgresql" "fail2ban")
    
    for service in "${services[@]}"; do
        if systemctl is-active --quiet "$service"; then
            log "✅ $service está rodando"
        else
            warn "❌ $service não está rodando"
            log "Tentando reiniciar $service..."
            systemctl restart "$service"
            
            if systemctl is-active --quiet "$service"; then
                log "✅ $service reiniciado com sucesso"
            else
                error "❌ Falha ao reiniciar $service"
            fi
        fi
    done
    
    # Verificar PM2
    if pm2 list | grep -q "online.*financas-zen"; then
        log "✅ Aplicação PM2 está rodando"
    else
        warn "❌ Aplicação PM2 não está rodando"
        log "Tentando reiniciar aplicação..."
        cd "$APP_DIR"
        pm2 restart financas-zen || pm2 start ecosystem.config.js
    fi
}

# Função para otimizar banco de dados
optimize_database() {
    info "Otimizando banco de dados..."
    
    DB_NAME="financas_zen"
    DB_USER="financas_user"
    
    # Executar VACUUM e ANALYZE
    log "Executando VACUUM ANALYZE..."
    psql -U "$DB_USER" -h localhost -d "$DB_NAME" -c "VACUUM ANALYZE;"
    
    # Verificar tamanho do banco
    DB_SIZE=$(psql -U "$DB_USER" -h localhost -d "$DB_NAME" -t -c "SELECT pg_size_pretty(pg_database_size('$DB_NAME'));" | xargs)
    log "Tamanho do banco de dados: $DB_SIZE"
    
    # Verificar conexões ativas
    ACTIVE_CONNECTIONS=$(psql -U "$DB_USER" -h localhost -d "$DB_NAME" -t -c "SELECT count(*) FROM pg_stat_activity WHERE state = 'active';" | xargs)
    log "Conexões ativas: $ACTIVE_CONNECTIONS"
    
    if [ "$ACTIVE_CONNECTIONS" -gt 50 ]; then
        warn "Muitas conexões ativas: $ACTIVE_CONNECTIONS"
    fi
}

# Função para verificar logs de erro
check_error_logs() {
    info "Verificando logs de erro..."
    
    # Verificar logs do Nginx
    NGINX_ERRORS=$(tail -100 /var/log/nginx/error.log | grep -c "error" || echo "0")
    if [ "$NGINX_ERRORS" -gt 10 ]; then
        warn "Muitos erros no Nginx: $NGINX_ERRORS nas últimas 100 linhas"
    else
        log "Logs do Nginx OK: $NGINX_ERRORS erros"
    fi
    
    # Verificar logs da aplicação
    if [ -f "$APP_DIR/logs/err.log" ]; then
        APP_ERRORS=$(tail -100 "$APP_DIR/logs/err.log" | wc -l)
        if [ "$APP_ERRORS" -gt 20 ]; then
            warn "Muitos erros na aplicação: $APP_ERRORS nas últimas 100 linhas"
        else
            log "Logs da aplicação OK: $APP_ERRORS linhas de erro"
        fi
    fi
}

# Função para verificar certificados SSL
check_ssl_certificates() {
    info "Verificando certificados SSL..."
    
    # Verificar se certbot está instalado
    if command -v certbot &> /dev/null; then
        # Verificar certificados que expiram em 30 dias
        EXPIRING_CERTS=$(certbot certificates 2>/dev/null | grep -c "VALID: .* (expires in [0-2][0-9] days)" || echo "0")
        
        if [ "$EXPIRING_CERTS" -gt 0 ]; then
            warn "Certificados SSL expirando em breve: $EXPIRING_CERTS"
            log "Tentando renovar certificados..."
            certbot renew --quiet
        else
            log "Certificados SSL OK"
        fi
    else
        warn "Certbot não instalado - SSL não verificado"
    fi
}

# Função para backup automático
create_backup() {
    info "Criando backup automático..."
    
    DATE=$(date +%Y%m%d_%H%M%S)
    DB_NAME="financas_zen"
    DB_USER="financas_user"
    
    # Backup do banco de dados
    BACKUP_FILE="$BACKUP_DIR/maintenance_backup_$DATE.sql"
    pg_dump -U "$DB_USER" -h localhost "$DB_NAME" > "$BACKUP_FILE"
    
    # Comprimir backup
    gzip "$BACKUP_FILE"
    
    log "Backup criado: maintenance_backup_$DATE.sql.gz"
    
    # Backup dos arquivos de configuração
    CONFIG_BACKUP="$BACKUP_DIR/config_backup_$DATE.tar.gz"
    tar -czf "$CONFIG_BACKUP" \
        /etc/nginx/sites-available/financas-zen \
        "$APP_DIR/.env.local" \
        "$APP_DIR/ecosystem.config.js" \
        2>/dev/null || warn "Alguns arquivos de configuração não foram encontrados"
    
    log "Backup de configuração criado: config_backup_$DATE.tar.gz"
}

# Função para verificar atualizações de segurança
check_security_updates() {
    info "Verificando atualizações de segurança..."
    
    # Atualizar lista de pacotes
    apt update -qq
    
    # Verificar atualizações de segurança
    SECURITY_UPDATES=$(apt list --upgradable 2>/dev/null | grep -c "security" || echo "0")
    
    if [ "$SECURITY_UPDATES" -gt 0 ]; then
        warn "Atualizações de segurança disponíveis: $SECURITY_UPDATES"
        log "Aplicando atualizações de segurança..."
        apt upgrade -y -qq
        
        # Verificar se reinicialização é necessária
        if [ -f /var/run/reboot-required ]; then
            warn "Reinicialização necessária após atualizações"
        fi
    else
        log "Sistema atualizado - sem atualizações de segurança pendentes"
    fi
}

# Função para gerar relatório
generate_report() {
    info "Gerando relatório de manutenção..."
    
    REPORT_FILE="/root/maintenance_report_$(date +%Y%m%d_%H%M%S).txt"
    
    cat > "$REPORT_FILE" << EOF
=== RELATÓRIO DE MANUTENÇÃO - $(date) ===

SISTEMA:
- Uptime: $(uptime)
- Espaço em disco: $(df -h / | awk 'NR==2 {print $5}') usado
- Uso de memória: $(free | awk 'NR==2{printf "%.0f%%", $3*100/$2}')
- Load average: $(uptime | awk -F'load average:' '{print $2}')

SERVIÇOS:
$(systemctl status nginx --no-pager -l | head -5)
$(systemctl status postgresql --no-pager -l | head -5)
$(pm2 status)

BANCO DE DADOS:
- Tamanho: $(psql -U financas_user -h localhost -d financas_zen -t -c "SELECT pg_size_pretty(pg_database_size('financas_zen'));" | xargs)
- Conexões ativas: $(psql -U financas_user -h localhost -d financas_zen -t -c "SELECT count(*) FROM pg_stat_activity WHERE state = 'active';" | xargs)

LOGS RECENTES:
--- Nginx Errors (últimas 5 linhas) ---
$(tail -5 /var/log/nginx/error.log)

--- Application Logs (últimas 5 linhas) ---
$(pm2 logs financas-zen --lines 5)

BACKUPS:
$(ls -la $BACKUP_DIR/*.gz | tail -5)

=== FIM DO RELATÓRIO ===
EOF

    log "Relatório salvo em: $REPORT_FILE"
}

# Menu principal
if [ "$#" -eq 0 ]; then
    echo ""
    echo "=== MANUTENÇÃO DO SISTEMA FINANÇAS ZEN ==="
    echo ""
    echo "Escolha uma opção:"
    echo "1) Manutenção completa (recomendado)"
    echo "2) Verificar apenas status dos serviços"
    echo "3) Otimizar banco de dados"
    echo "4) Criar backup manual"
    echo "5) Verificar logs de erro"
    echo "6) Verificar certificados SSL"
    echo "7) Gerar relatório do sistema"
    echo "8) Limpeza de arquivos temporários"
    echo ""
    read -p "Opção (1-8): " OPTION
    
    case $OPTION in
        1)
            check_disk_space
            check_memory
            check_services
            optimize_database
            check_error_logs
            check_ssl_certificates
            create_backup
            check_security_updates
            generate_report
            ;;
        2) check_services ;;
        3) optimize_database ;;
        4) create_backup ;;
        5) check_error_logs ;;
        6) check_ssl_certificates ;;
        7) generate_report ;;
        8) check_disk_space ;;
        *) error "Opção inválida" ;;
    esac
else
    # Executar manutenção completa se chamado com parâmetro
    if [ "$1" = "full" ]; then
        check_disk_space
        check_memory
        check_services
        optimize_database
        check_error_logs
        check_ssl_certificates
        create_backup
        check_security_updates
        generate_report
    fi
fi

info "✅ Manutenção concluída!"

# Configurar cron job se não existir
if ! crontab -l 2>/dev/null | grep -q "maintenance.sh"; then
    log "Configurando manutenção automática..."
    (crontab -l 2>/dev/null; echo "0 3 * * 0 /root/maintenance.sh full") | crontab -
    log "Manutenção automática configurada para domingos às 3h"
fi