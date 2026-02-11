#!/bin/bash

################################################################################
# 🔍 SCRIPT DE VERIFICAÇÃO: HestiaCP + Financas Zen
# 
# Uso: bash verify-hestiacp-installation.sh
#
# Verifica se a instalação foi bem-sucedida
################################################################################

set -e

# Cores
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# Contadores
PASSED=0
FAILED=0
WARNINGS=0

# Funções
print_header() {
    echo -e "${BLUE}================================${NC}"
    echo -e "${BLUE}$1${NC}"
    echo -e "${BLUE}================================${NC}"
}

print_pass() {
    echo -e "${GREEN}✅ $1${NC}"
    ((PASSED++))
}

print_fail() {
    echo -e "${RED}❌ $1${NC}"
    ((FAILED++))
}

print_warn() {
    echo -e "${YELLOW}⚠️  $1${NC}"
    ((WARNINGS++))
}

print_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

# Verificações
check_hestiacp() {
    print_header "VERIFICANDO HESTIACP"
    
    if systemctl is-active --quiet hestia; then
        print_pass "HestiaCP está rodando"
    else
        print_fail "HestiaCP não está rodando"
    fi
    
    if [ -f /usr/local/hestia/bin/v-list-users ]; then
        print_pass "Binários do HestiaCP encontrados"
    else
        print_fail "Binários do HestiaCP não encontrados"
    fi
    
    if [ -f /root/.hestia_admin_password ]; then
        print_pass "Arquivo de senha do admin encontrado"
    else
        print_warn "Arquivo de senha do admin não encontrado"
    fi
    
    echo ""
}

check_nginx() {
    print_header "VERIFICANDO NGINX"
    
    if systemctl is-active --quiet nginx; then
        print_pass "Nginx está rodando"
    else
        print_fail "Nginx não está rodando"
    fi
    
    if nginx -t 2>&1 | grep -q "successful"; then
        print_pass "Configuração Nginx válida"
    else
        print_fail "Configuração Nginx inválida"
    fi
    
    if [ -f /etc/nginx/conf.d/financaskvm-proxy.conf ]; then
        print_pass "Configuração de reverse proxy encontrada"
    else
        print_fail "Configuração de reverse proxy não encontrada"
    fi
    
    echo ""
}

check_ssl() {
    print_header "VERIFICANDO SSL"
    
    if command -v certbot &> /dev/null; then
        print_pass "Certbot instalado"
    else
        print_fail "Certbot não instalado"
    fi
    
    if certbot certificates 2>/dev/null | grep -q "financaskvm"; then
        print_pass "Certificado SSL encontrado"
        certbot certificates | grep -A 2 "financaskvm"
    else
        print_warn "Certificado SSL não encontrado"
    fi
    
    if systemctl is-active --quiet certbot.timer; then
        print_pass "Timer de renovação SSL ativo"
    else
        print_warn "Timer de renovação SSL não ativo"
    fi
    
    echo ""
}

check_postgresql() {
    print_header "VERIFICANDO POSTGRESQL"
    
    if systemctl is-active --quiet postgresql; then
        print_pass "PostgreSQL está rodando"
    else
        print_fail "PostgreSQL não está rodando"
    fi
    
    if PGPASSWORD="00Wab7mYk062ICGz0GFVKRD5D0sBj6vHiN41HGq5z6ONlEnlLVbI47lTpAwZKVt7" \
       psql -h 127.0.0.1 -U postgres -d postgres -c "SELECT 1" &>/dev/null; then
        print_pass "Conexão com PostgreSQL OK"
    else
        print_fail "Não conseguiu conectar ao PostgreSQL"
    fi
    
    echo ""
}

check_pm2() {
    print_header "VERIFICANDO PM2"
    
    if command -v pm2 &> /dev/null; then
        print_pass "PM2 instalado"
    else
        print_fail "PM2 não instalado"
    fi
    
    if pm2 list 2>/dev/null | grep -q "financaskvm"; then
        if pm2 list 2>/dev/null | grep "financaskvm" | grep -q "online"; then
            print_pass "Aplicação PM2 (financaskvm) está online"
        else
            print_fail "Aplicação PM2 (financaskvm) não está online"
        fi
    else
        print_fail "Aplicação PM2 (financaskvm) não encontrada"
    fi
    
    echo ""
}

check_backup() {
    print_header "VERIFICANDO BACKUP"
    
    if [ -f /root/backup-financaskvm.sh ]; then
        print_pass "Script de backup encontrado"
    else
        print_fail "Script de backup não encontrado"
    fi
    
    if crontab -l 2>/dev/null | grep -q "backup-financaskvm"; then
        print_pass "Cron job de backup configurado"
        print_info "Agendamento:"
        crontab -l 2>/dev/null | grep "backup-financaskvm"
    else
        print_fail "Cron job de backup não configurado"
    fi
    
    if [ -d /root/backups ]; then
        print_pass "Diretório de backup existe"
        BACKUP_COUNT=$(find /root/backups -name "*.dump" 2>/dev/null | wc -l)
        print_info "Backups encontrados: $BACKUP_COUNT"
    else
        print_warn "Diretório de backup não existe"
    fi
    
    echo ""
}

check_firewall() {
    print_header "VERIFICANDO FIREWALL"
    
    if command -v ufw &> /dev/null; then
        print_pass "UFW instalado"
    else
        print_fail "UFW não instalado"
    fi
    
    if ufw status | grep -q "Status: active"; then
        print_pass "Firewall está ativo"
        print_info "Regras:"
        ufw status | grep -E "^[0-9]"
    else
        print_warn "Firewall não está ativo"
    fi
    
    echo ""
}

check_connectivity() {
    print_header "VERIFICANDO CONECTIVIDADE"
    
    print_info "Testando localhost:3000..."
    if curl -s -o /dev/null -w "%{http_code}" http://localhost:3000 | grep -q "200\|301\|302"; then
        print_pass "Aplicação responde em localhost:3000"
    else
        print_fail "Aplicação não responde em localhost:3000"
    fi
    
    print_info "Testando health check..."
    HEALTH=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/api/health)
    if [ "$HEALTH" = "200" ]; then
        print_pass "Health check OK (HTTP $HEALTH)"
    else
        print_warn "Health check retornou HTTP $HEALTH"
    fi
    
    print_info "Testando HTTPS..."
    HTTPS=$(curl -s -o /dev/null -w "%{http_code}" -k https://financaskvm.72.60.195.200.sslip.io 2>/dev/null)
    if [ "$HTTPS" = "200" ] || [ "$HTTPS" = "301" ] || [ "$HTTPS" = "302" ]; then
        print_pass "HTTPS OK (HTTP $HTTPS)"
    else
        print_warn "HTTPS retornou HTTP $HTTPS"
    fi
    
    echo ""
}

check_ports() {
    print_header "VERIFICANDO PORTAS"
    
    PORTS=(22 80 443 3000 8083 5432)
    
    for port in "${PORTS[@]}"; do
        if netstat -tulpn 2>/dev/null | grep -q ":$port "; then
            print_pass "Porta $port está aberta"
        else
            print_warn "Porta $port não está aberta"
        fi
    done
    
    echo ""
}

check_disk_space() {
    print_header "VERIFICANDO ESPAÇO EM DISCO"
    
    DISK_USAGE=$(df / | awk 'NR==2 {print $5}' | sed 's/%//')
    DISK_AVAILABLE=$(df -h / | awk 'NR==2 {print $4}')
    
    if [ "$DISK_USAGE" -lt 80 ]; then
        print_pass "Espaço em disco OK ($DISK_USAGE% usado, $DISK_AVAILABLE disponível)"
    elif [ "$DISK_USAGE" -lt 90 ]; then
        print_warn "Espaço em disco baixo ($DISK_USAGE% usado, $DISK_AVAILABLE disponível)"
    else
        print_fail "Espaço em disco crítico ($DISK_USAGE% usado, $DISK_AVAILABLE disponível)"
    fi
    
    echo ""
}

check_memory() {
    print_header "VERIFICANDO MEMÓRIA"
    
    MEMORY_TOTAL=$(free -m | awk 'NR==2 {print $2}')
    MEMORY_USED=$(free -m | awk 'NR==2 {print $3}')
    MEMORY_PERCENT=$((MEMORY_USED * 100 / MEMORY_TOTAL))
    
    if [ "$MEMORY_PERCENT" -lt 80 ]; then
        print_pass "Memória OK ($MEMORY_PERCENT% usado de ${MEMORY_TOTAL}MB)"
    elif [ "$MEMORY_PERCENT" -lt 90 ]; then
        print_warn "Memória alta ($MEMORY_PERCENT% usado de ${MEMORY_TOTAL}MB)"
    else
        print_fail "Memória crítica ($MEMORY_PERCENT% usado de ${MEMORY_TOTAL}MB)"
    fi
    
    echo ""
}

check_env() {
    print_header "VERIFICANDO VARIÁVEIS DE AMBIENTE"
    
    if [ -f /root/financaskvm/.env.production ]; then
        print_pass "Arquivo .env.production encontrado"
        
        if grep -q "NEXTAUTH_URL=https://" /root/financaskvm/.env.production; then
            print_pass "NEXTAUTH_URL configurado com HTTPS"
        else
            print_warn "NEXTAUTH_URL pode não estar configurado com HTTPS"
        fi
        
        if grep -q "DATABASE_URL=" /root/financaskvm/.env.production; then
            print_pass "DATABASE_URL configurado"
        else
            print_fail "DATABASE_URL não configurado"
        fi
    else
        print_fail "Arquivo .env.production não encontrado"
    fi
    
    echo ""
}

show_summary() {
    print_header "RESUMO DA VERIFICAÇÃO"
    
    echo ""
    echo -e "${GREEN}✅ Passou: $PASSED${NC}"
    echo -e "${RED}❌ Falhou: $FAILED${NC}"
    echo -e "${YELLOW}⚠️  Avisos: $WARNINGS${NC}"
    echo ""
    
    if [ "$FAILED" -eq 0 ]; then
        echo -e "${GREEN}🎉 INSTALAÇÃO CONCLUÍDA COM SUCESSO!${NC}"
        echo ""
        echo "Seu servidor está pronto para produção!"
        echo ""
        echo "Próximos passos:"
        echo "1. Acessar painel HestiaCP: https://IP:8083"
        echo "2. Acessar aplicação: https://financaskvm.72.60.195.200.sslip.io"
        echo "3. Testar funcionalidades"
        echo "4. Monitorar logs"
    else
        echo -e "${RED}⚠️  EXISTEM PROBLEMAS A RESOLVER${NC}"
        echo ""
        echo "Verifique os itens marcados com ❌ acima"
    fi
    
    echo ""
}

# Executar verificações
main() {
    print_header "🔍 VERIFICAÇÃO: HestiaCP + Financas Zen"
    echo ""
    
    check_hestiacp
    check_nginx
    check_ssl
    check_postgresql
    check_pm2
    check_backup
    check_firewall
    check_connectivity
    check_ports
    check_disk_space
    check_memory
    check_env
    
    show_summary
}

main
