#!/bin/bash

# Script de configuração inicial do servidor KVM Hostinger
# Execute como root: bash setup-server.sh

set -e

echo "🚀 Iniciando configuração do servidor para Finanças Zen..."

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Função para log colorido
log() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Verificar se está rodando como root
if [ "$EUID" -ne 0 ]; then
    error "Este script deve ser executado como root"
    exit 1
fi

# Atualizar sistema
log "Atualizando sistema..."
apt update && apt upgrade -y

# Instalar Node.js 18 LTS
log "Instalando Node.js 18 LTS..."
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
apt-get install -y nodejs

# Verificar instalação do Node.js
node_version=$(node --version)
npm_version=$(npm --version)
log "Node.js instalado: $node_version"
log "NPM instalado: $npm_version"

# Instalar PM2
log "Instalando PM2..."
npm install -g pm2

# Instalar Nginx
log "Instalando Nginx..."
apt install nginx -y

# Instalar PostgreSQL
log "Instalando PostgreSQL..."
apt install postgresql postgresql-contrib -y

# Instalar Git
log "Instalando Git..."
apt install git -y

# Instalar Certbot para SSL
log "Instalando Certbot..."
apt install certbot python3-certbot-nginx -y

# Instalar outras dependências úteis
log "Instalando dependências adicionais..."
apt install -y curl wget unzip htop nano vim ufw

# Configurar firewall básico
log "Configurando firewall..."
ufw allow ssh
ufw allow 'Nginx Full'
ufw --force enable

# Criar diretório para backups
log "Criando diretório de backups..."
mkdir -p /root/backups
chmod 700 /root/backups

# Configurar PostgreSQL
log "Configurando PostgreSQL..."
systemctl start postgresql
systemctl enable postgresql

# Criar usuário e banco de dados
log "Configurando banco de dados..."
sudo -u postgres psql << EOF
CREATE DATABASE financas_zen;
CREATE USER financas_user WITH ENCRYPTED PASSWORD 'financas_zen_2024!';
GRANT ALL PRIVILEGES ON DATABASE financas_zen TO financas_user;
ALTER USER financas_user CREATEDB;
\q
EOF

# Configurar Nginx (configuração básica)
log "Configurando Nginx..."
systemctl start nginx
systemctl enable nginx

# Criar diretório para aplicação
log "Criando diretório da aplicação..."
mkdir -p /var/www/financas-zen
chown -R www-data:www-data /var/www/financas-zen

# Configurar logrotate para logs da aplicação
log "Configurando rotação de logs..."
cat > /etc/logrotate.d/financas-zen << EOF
/var/www/financas-zen/logs/*.log {
    daily
    missingok
    rotate 30
    compress
    delaycompress
    notifempty
    create 644 www-data www-data
    postrotate
        pm2 reload financas-zen
    endscript
}
EOF

# Otimizar PostgreSQL para servidor pequeno/médio
log "Otimizando PostgreSQL..."
PG_VERSION=$(ls /etc/postgresql/)
PG_CONFIG="/etc/postgresql/$PG_VERSION/main/postgresql.conf"

# Backup da configuração original
cp "$PG_CONFIG" "$PG_CONFIG.backup"

# Aplicar otimizações básicas
cat >> "$PG_CONFIG" << EOF

# Otimizações para servidor KVM
shared_buffers = 256MB
effective_cache_size = 1GB
maintenance_work_mem = 64MB
checkpoint_completion_target = 0.9
wal_buffers = 16MB
default_statistics_target = 100
random_page_cost = 1.1
effective_io_concurrency = 200
work_mem = 4MB
max_connections = 100
EOF

# Reiniciar PostgreSQL para aplicar configurações
systemctl restart postgresql

# Criar script de backup automático
log "Criando script de backup automático..."
cat > /root/backup-db.sh << 'EOF'
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/root/backups"
DB_NAME="financas_zen"
DB_USER="financas_user"

# Criar backup
pg_dump -U $DB_USER -h localhost $DB_NAME > $BACKUP_DIR/financas_zen_$DATE.sql

# Comprimir backup
gzip $BACKUP_DIR/financas_zen_$DATE.sql

# Remover backups antigos (manter apenas 7 dias)
find $BACKUP_DIR -name "*.sql.gz" -mtime +7 -delete

echo "Backup criado: financas_zen_$DATE.sql.gz"
EOF

chmod +x /root/backup-db.sh

# Configurar cron para backup diário às 2h
log "Configurando backup automático..."
(crontab -l 2>/dev/null; echo "0 2 * * * /root/backup-db.sh") | crontab -

# Criar script de monitoramento
log "Criando script de monitoramento..."
cat > /root/monitor.sh << 'EOF'
#!/bin/bash

echo "=== Status dos Serviços ==="
systemctl status nginx --no-pager -l
echo ""
systemctl status postgresql --no-pager -l
echo ""

echo "=== Status PM2 ==="
pm2 status

echo ""
echo "=== Uso de Recursos ==="
free -h
df -h
echo ""

echo "=== Últimas linhas dos logs ==="
echo "--- Nginx Error Log ---"
tail -n 5 /var/log/nginx/error.log
echo ""
echo "--- PM2 Logs ---"
pm2 logs --lines 5
EOF

chmod +x /root/monitor.sh

# Configurações de segurança básicas
log "Aplicando configurações de segurança..."

# Configurar fail2ban (opcional, mas recomendado)
apt install fail2ban -y
systemctl enable fail2ban
systemctl start fail2ban

# Configurar limites de sistema
cat >> /etc/security/limits.conf << EOF
* soft nofile 65536
* hard nofile 65536
* soft nproc 32768
* hard nproc 32768
EOF

# Configurar sysctl para otimização de rede
cat >> /etc/sysctl.conf << EOF
# Otimizações de rede
net.core.somaxconn = 65536
net.core.netdev_max_backlog = 5000
net.ipv4.tcp_max_syn_backlog = 65536
net.ipv4.tcp_keepalive_time = 600
net.ipv4.tcp_keepalive_intvl = 60
net.ipv4.tcp_keepalive_probes = 10
EOF

sysctl -p

log "✅ Configuração inicial concluída!"
log ""
log "Próximos passos:"
log "1. Configure seu domínio para apontar para este servidor"
log "2. Execute o script de deploy: bash deploy-app.sh"
log "3. Configure SSL com: certbot --nginx -d seudominio.com"
log ""
log "Scripts disponíveis:"
log "- /root/backup-db.sh - Backup manual do banco"
log "- /root/monitor.sh - Monitorar status do sistema"
log ""
log "Credenciais do banco:"
log "- Database: financas_zen"
log "- User: financas_user"
log "- Password: financas_zen_2024!"
log ""
warn "IMPORTANTE: Altere a senha do banco de dados antes de colocar em produção!"