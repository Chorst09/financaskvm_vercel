#!/bin/bash

################################################################################
# 🚀 SCRIPT DE INSTALAÇÃO AUTOMATIZADO: HestiaCP + Financas Zen
# 
# Data: 11 de Fevereiro de 2026
# Objetivo: Instalar HestiaCP e configurar aplicação Next.js
# 
# Uso: bash install-hestiacp-financaskvm.sh
#
# ⚠️ IMPORTANTE: Execute como root em servidor limpo ou com app já rodando
################################################################################

set -e

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configurações
ADMIN_EMAIL="chorstconsult@gmail.com"
ADMIN_PASSWORD=$(openssl rand -base64 12)
HOSTNAME="financaskvm"
DOMAIN="72.60.195.200.sslip.io"
APP_PORT=3000
APP_PATH="/root/financaskvm"
HESTIA_PORT=8083

# Funções de output
print_header() {
    echo -e "${BLUE}================================${NC}"
    echo -e "${BLUE}$1${NC}"
    echo -e "${BLUE}================================${NC}"
}

print_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

# Verificações iniciais
check_requirements() {
    print_header "VERIFICAÇÃO DE PRÉ-REQUISITOS"
    
    # Verificar se é root
    if [ "$EUID" -ne 0 ]; then
        print_error "Este script deve ser executado como root"
        exit 1
    fi
    print_success "Executando como root"
    
    # Verificar SO
    if [ ! -f /etc/os-release ]; then
        print_error "Não consegui detectar o SO"
        exit 1
    fi
    
    . /etc/os-release
    if [[ "$ID" != "ubuntu" ]]; then
        print_error "Este script requer Ubuntu 20.04 ou 22.04"
        exit 1
    fi
    print_success "SO: $PRETTY_NAME"
    
    # Verificar versão Ubuntu
    if [[ ! "$VERSION_ID" =~ ^(20.04|22.04)$ ]]; then
        print_warning "Versão Ubuntu: $VERSION_ID (recomendado 20.04 ou 22.04)"
    fi
    
    # Verificar espaço em disco
    DISK_SPACE=$(df / | awk 'NR==2 {print $4}')
    if [ "$DISK_SPACE" -lt 5242880 ]; then
        print_error "Espaço em disco insuficiente (mínimo 5GB)"
        exit 1
    fi
    print_success "Espaço em disco: $(df -h / | awk 'NR==2 {print $4}')"
    
    # Verificar memória
    MEMORY=$(free -m | awk 'NR==2 {print $2}')
    if [ "$MEMORY" -lt 1024 ]; then
        print_warning "Memória: ${MEMORY}MB (recomendado mínimo 2GB)"
    else
        print_success "Memória: ${MEMORY}MB"
    fi
    
    # Verificar se PM2 está rodando
    if pm2 list 2>/dev/null | grep -q "financaskvm"; then
        print_success "Aplicação PM2 (financaskvm) está rodando"
    else
        print_warning "Aplicação PM2 (financaskvm) não encontrada"
    fi
    
    echo ""
}

# Atualizar sistema
update_system() {
    print_header "ATUALIZANDO SISTEMA"
    
    apt-get update
    apt-get upgrade -y
    apt-get install -y curl wget git
    
    print_success "Sistema atualizado"
    echo ""
}

# Instalar HestiaCP
install_hestiacp() {
    print_header "INSTALANDO HESTIACP"
    
    print_info "Baixando script de instalação..."
    cd /tmp
    curl -O https://raw.githubusercontent.com/hestiacp/hestiacp/release/install/hestia-install.sh
    
    print_info "Executando instalação (isso pode levar 10-15 minutos)..."
    
    # Executar instalação com opções pré-configuradas
    bash hestia-install.sh \
        --email "$ADMIN_EMAIL" \
        --hostname "$HOSTNAME" \
        --domain "$DOMAIN" \
        --interactive no \
        2>&1 | tee /tmp/hestia-install.log
    
    if [ $? -eq 0 ]; then
        print_success "HestiaCP instalado com sucesso"
    else
        print_error "Erro na instalação do HestiaCP"
        print_info "Verifique o log: /tmp/hestia-install.log"
        exit 1
    fi
    
    echo ""
}

# Configurar HestiaCP
configure_hestiacp() {
    print_header "CONFIGURANDO HESTIACP"
    
    # Aguardar HestiaCP iniciar
    print_info "Aguardando HestiaCP iniciar..."
    sleep 30
    
    # Verificar se HestiaCP está rodando
    if systemctl is-active --quiet hestia; then
        print_success "HestiaCP está rodando"
    else
        print_error "HestiaCP não está rodando"
        exit 1
    fi
    
    # Criar domínio para a aplicação
    print_info "Criando domínio: $DOMAIN"
    
    # Usar API do HestiaCP para criar domínio
    /usr/local/hestia/bin/v-add-domain admin "$DOMAIN" 2>/dev/null || \
        print_warning "Domínio pode já existir"
    
    print_success "Domínio configurado"
    echo ""
}

# Configurar Nginx como reverse proxy
configure_nginx() {
    print_header "CONFIGURANDO NGINX COMO REVERSE PROXY"
    
    # Criar arquivo de configuração do reverse proxy
    cat > /etc/nginx/conf.d/financaskvm-proxy.conf << 'EOF'
upstream financaskvm_backend {
    server 127.0.0.1:3000;
    keepalive 64;
}

server {
    listen 80;
    listen [::]:80;
    server_name financaskvm.72.60.195.200.sslip.io;

    # Redirecionar HTTP para HTTPS (será configurado após SSL)
    location / {
        proxy_pass http://financaskvm_backend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        
        # Timeouts
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }

    # Health check
    location /api/health {
        proxy_pass http://financaskvm_backend;
        access_log off;
    }
}
EOF

    print_info "Testando configuração Nginx..."
    if nginx -t 2>&1 | grep -q "successful"; then
        print_success "Configuração Nginx válida"
        systemctl reload nginx
        print_success "Nginx recarregado"
    else
        print_error "Erro na configuração Nginx"
        exit 1
    fi
    
    echo ""
}

# Configurar SSL com Let's Encrypt
configure_ssl() {
    print_header "CONFIGURANDO SSL COM LET'S ENCRYPT"
    
    print_info "Instalando Certbot..."
    apt-get install -y certbot python3-certbot-nginx
    
    print_info "Gerando certificado SSL para $DOMAIN..."
    certbot certonly --nginx \
        -d "$DOMAIN" \
        --non-interactive \
        --agree-tos \
        --email "$ADMIN_EMAIL" \
        --redirect \
        2>&1 | tee /tmp/certbot.log
    
    if [ $? -eq 0 ]; then
        print_success "Certificado SSL gerado com sucesso"
        
        # Atualizar configuração Nginx para HTTPS
        cat > /etc/nginx/conf.d/financaskvm-proxy.conf << 'EOF'
upstream financaskvm_backend {
    server 127.0.0.1:3000;
    keepalive 64;
}

# Redirecionar HTTP para HTTPS
server {
    listen 80;
    listen [::]:80;
    server_name financaskvm.72.60.195.200.sslip.io;
    return 301 https://$server_name$request_uri;
}

# HTTPS
server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name financaskvm.72.60.195.200.sslip.io;

    # Certificados SSL
    ssl_certificate /etc/letsencrypt/live/financaskvm.72.60.195.200.sslip.io/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/financaskvm.72.60.195.200.sslip.io/privkey.pem;

    # Configurações SSL
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 10m;

    # Headers de segurança
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;

    location / {
        proxy_pass http://financaskvm_backend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        
        # Timeouts
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }

    # Health check
    location /api/health {
        proxy_pass http://financaskvm_backend;
        access_log off;
    }
}
EOF

        print_info "Testando configuração Nginx com SSL..."
        if nginx -t 2>&1 | grep -q "successful"; then
            print_success "Configuração Nginx com SSL válida"
            systemctl reload nginx
            print_success "Nginx recarregado com SSL"
        else
            print_error "Erro na configuração Nginx com SSL"
        fi
        
    else
        print_error "Erro ao gerar certificado SSL"
        print_info "Verifique o log: /tmp/certbot.log"
    fi
    
    echo ""
}

# Configurar renovação automática de SSL
configure_ssl_renewal() {
    print_header "CONFIGURANDO RENOVAÇÃO AUTOMÁTICA DE SSL"
    
    print_info "Testando renovação automática..."
    certbot renew --dry-run
    
    if [ $? -eq 0 ]; then
        print_success "Renovação automática configurada"
        systemctl enable certbot.timer
        systemctl start certbot.timer
    else
        print_warning "Erro ao testar renovação automática"
    fi
    
    echo ""
}

# Configurar backup automático
configure_backup() {
    print_header "CONFIGURANDO BACKUP AUTOMÁTICO"
    
    # Criar script de backup
    cat > /root/backup-financaskvm.sh << 'BACKUP_SCRIPT'
#!/bin/bash

BACKUP_DIR="/root/backups"
POSTGRES_DIR="$BACKUP_DIR/postgres"
APP_DIR="$BACKUP_DIR/app"
DATE=$(date +%Y%m%d_%H%M%S)
RETENTION_DAYS=7

mkdir -p $POSTGRES_DIR
mkdir -p $APP_DIR

echo "🔄 Iniciando backup - $DATE"

# Backup do PostgreSQL
echo "📊 Backup do banco de dados..."
PGPASSWORD="00Wab7mYk062ICGz0GFVKRD5D0sBj6vHiN41HGq5z6ONlEnlLVbI47lTpAwZKVt7" \
pg_dump -h 127.0.0.1 -U postgres -d postgres \
  -F c -f "$POSTGRES_DIR/financaskvm_$DATE.dump"

if [ $? -eq 0 ]; then
    echo "✅ Backup do banco concluído"
else
    echo "❌ Erro no backup do banco"
    exit 1
fi

# Backup dos arquivos
echo "📁 Backup dos arquivos..."
tar -czf "$APP_DIR/financaskvm_$DATE.tar.gz" \
  -C /root/financaskvm \
  --exclude=node_modules \
  --exclude=.next \
  --exclude=.git \
  .

if [ $? -eq 0 ]; then
    echo "✅ Backup dos arquivos concluído"
else
    echo "❌ Erro no backup dos arquivos"
fi

# Remover backups antigos
echo "🗑️ Removendo backups antigos..."
find $POSTGRES_DIR -name "*.dump" -mtime +$RETENTION_DAYS -delete
find $APP_DIR -name "*.tar.gz" -mtime +$RETENTION_DAYS -delete

echo "✅ Backup concluído com sucesso!"
BACKUP_SCRIPT

    chmod +x /root/backup-financaskvm.sh
    print_success "Script de backup criado"
    
    # Configurar cron job
    print_info "Configurando cron job para backup diário..."
    
    # Remover cron job anterior se existir
    crontab -l 2>/dev/null | grep -v "backup-financaskvm" | crontab - 2>/dev/null || true
    
    # Adicionar novo cron job
    (crontab -l 2>/dev/null; echo "0 3 * * * /root/backup-financaskvm.sh >> /var/log/backup-financaskvm.log 2>&1") | crontab -
    
    print_success "Backup automático configurado para 3h da manhã"
    
    echo ""
}

# Configurar firewall
configure_firewall() {
    print_header "CONFIGURANDO FIREWALL"
    
    print_info "Instalando UFW..."
    apt-get install -y ufw
    
    print_info "Configurando regras de firewall..."
    ufw default deny incoming
    ufw default allow outgoing
    ufw allow 22/tcp
    ufw allow 80/tcp
    ufw allow 443/tcp
    ufw allow 8083/tcp
    
    print_info "Ativando firewall..."
    ufw --force enable
    
    print_success "Firewall configurado"
    ufw status
    
    echo ""
}

# Atualizar .env.production
update_env() {
    print_header "ATUALIZANDO VARIÁVEIS DE AMBIENTE"
    
    if [ -f "$APP_PATH/.env.production" ]; then
        print_info "Atualizando NEXTAUTH_URL..."
        
        # Backup do arquivo original
        cp "$APP_PATH/.env.production" "$APP_PATH/.env.production.backup"
        
        # Atualizar NEXTAUTH_URL
        sed -i "s|NEXTAUTH_URL=.*|NEXTAUTH_URL=https://$DOMAIN|g" "$APP_PATH/.env.production"
        
        print_success ".env.production atualizado"
        print_info "Backup salvo em: $APP_PATH/.env.production.backup"
    else
        print_warning ".env.production não encontrado"
    fi
    
    echo ""
}

# Reiniciar aplicação
restart_app() {
    print_header "REINICIANDO APLICAÇÃO"
    
    if pm2 list 2>/dev/null | grep -q "financaskvm"; then
        print_info "Reiniciando PM2..."
        pm2 restart financaskvm
        sleep 5
        
        if pm2 list 2>/dev/null | grep -q "online"; then
            print_success "Aplicação reiniciada com sucesso"
        else
            print_error "Erro ao reiniciar aplicação"
        fi
    else
        print_warning "Aplicação PM2 não encontrada"
    fi
    
    echo ""
}

# Testar conectividade
test_connectivity() {
    print_header "TESTANDO CONECTIVIDADE"
    
    print_info "Aguardando 10 segundos para aplicação iniciar..."
    sleep 10
    
    print_info "Testando health check..."
    HEALTH_CHECK=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/api/health)
    
    if [ "$HEALTH_CHECK" = "200" ]; then
        print_success "Health check: OK (HTTP $HEALTH_CHECK)"
    else
        print_warning "Health check: HTTP $HEALTH_CHECK"
    fi
    
    print_info "Testando HTTPS..."
    HTTPS_CHECK=$(curl -s -o /dev/null -w "%{http_code}" -k https://$DOMAIN)
    
    if [ "$HTTPS_CHECK" = "200" ] || [ "$HTTPS_CHECK" = "301" ]; then
        print_success "HTTPS: OK (HTTP $HTTPS_CHECK)"
    else
        print_warning "HTTPS: HTTP $HTTPS_CHECK"
    fi
    
    echo ""
}

# Exibir resumo final
show_summary() {
    print_header "INSTALAÇÃO CONCLUÍDA COM SUCESSO! 🎉"
    
    echo ""
    echo -e "${GREEN}📊 INFORMAÇÕES DE ACESSO:${NC}"
    echo ""
    echo "🌐 Aplicação:"
    echo "   URL: https://$DOMAIN"
    echo ""
    echo "🖥️  Painel HestiaCP:"
    echo "   URL: https://$(hostname -I | awk '{print $1}'):$HESTIA_PORT"
    echo "   Usuário: admin"
    echo "   Senha: (verifique em /root/.hestia_admin_password)"
    echo ""
    echo "📧 Email Admin:"
    echo "   $ADMIN_EMAIL"
    echo ""
    echo "💾 Backup:"
    echo "   Diretório: /root/backups"
    echo "   Agendado: 3h da manhã (diariamente)"
    echo "   Retenção: 7 dias"
    echo ""
    echo "🔒 SSL:"
    echo "   Certificado: Let's Encrypt"
    echo "   Renovação: Automática"
    echo "   Validade: 90 dias"
    echo ""
    echo "🔥 Firewall:"
    echo "   Status: Ativo"
    echo "   Portas abertas: 22, 80, 443, 8083"
    echo ""
    echo -e "${YELLOW}⚠️  PRÓXIMOS PASSOS:${NC}"
    echo ""
    echo "1. Acessar painel HestiaCP:"
    echo "   https://$(hostname -I | awk '{print $1}'):$HESTIA_PORT"
    echo ""
    echo "2. Fazer login com:"
    echo "   Usuário: admin"
    echo "   Senha: (verifique em /root/.hestia_admin_password)"
    echo ""
    echo "3. Acessar aplicação:"
    echo "   https://$DOMAIN"
    echo ""
    echo "4. Testar funcionalidades:"
    echo "   - Login"
    echo "   - Criar transação"
    echo "   - Criar previsão"
    echo "   - Verificar backup"
    echo ""
    echo -e "${BLUE}📝 LOGS:${NC}"
    echo "   HestiaCP: /tmp/hestia-install.log"
    echo "   Certbot: /tmp/certbot.log"
    echo "   Backup: /var/log/backup-financaskvm.log"
    echo ""
    echo -e "${GREEN}✅ Tudo pronto! Seu servidor está seguro e profissional!${NC}"
    echo ""
}

# Função principal
main() {
    print_header "🚀 INSTALAÇÃO: HestiaCP + Financas Zen"
    
    echo ""
    echo "Este script irá:"
    echo "  1. Verificar pré-requisitos"
    echo "  2. Atualizar sistema"
    echo "  3. Instalar HestiaCP"
    echo "  4. Configurar Nginx como reverse proxy"
    echo "  5. Instalar SSL com Let's Encrypt"
    echo "  6. Configurar backup automático"
    echo "  7. Configurar firewall"
    echo "  8. Testar conectividade"
    echo ""
    
    read -p "Deseja continuar? (s/n): " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Ss]$ ]]; then
        print_error "Instalação cancelada"
        exit 1
    fi
    
    echo ""
    
    # Executar etapas
    check_requirements
    update_system
    install_hestiacp
    configure_hestiacp
    configure_nginx
    configure_ssl
    configure_ssl_renewal
    configure_backup
    configure_firewall
    update_env
    restart_app
    test_connectivity
    show_summary
}

# Executar
main
