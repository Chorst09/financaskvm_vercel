#!/bin/bash

################################################################################
# Script: Configuração Nginx + SSL + Backup (SEM HestiaCP)
# Descrição: Solução simples e rápida para adicionar HTTPS e backup
# Tempo estimado: 5-10 minutos
# Data: 11 de Fevereiro de 2026
################################################################################

set -e  # Parar em caso de erro

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configurações
DOMAIN="financaskvm.72.60.195.200.sslip.io"
EMAIL="chorstconsult@gmail.com"
APP_PORT="3000"
APP_DIR="/root/financaskvm"

echo -e "${BLUE}================================${NC}"
echo -e "${BLUE}CONFIGURAÇÃO NGINX + SSL + BACKUP${NC}"
echo -e "${BLUE}================================${NC}"
echo ""

# Verificar se é root
if [ "$EUID" -ne 0 ]; then 
    echo -e "${RED}❌ Este script deve ser executado como root${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Executando como root${NC}"
echo ""

################################################################################
# PASSO 1: Remover HestiaCP parcialmente instalado
################################################################################

echo -e "${YELLOW}🧹 PASSO 1: Limpando instalação parcial do HestiaCP...${NC}"

# Parar serviços do HestiaCP se existirem
systemctl stop hestia 2>/dev/null || true
systemctl stop apache2 2>/dev/null || true

# Remover pacotes do HestiaCP
apt-get remove -y hestia hestia-nginx hestia-php apache2 2>/dev/null || true
apt-get autoremove -y 2>/dev/null || true

# Remover diretórios do HestiaCP
rm -rf /usr/local/hestia 2>/dev/null || true
rm -rf /etc/hestia 2>/dev/null || true
rm -rf /home/admin 2>/dev/null || true

# Remover usuários do HestiaCP
userdel -r admin 2>/dev/null || true
userdel -r hestiaweb 2>/dev/null || true
userdel -r hestiamail 2>/dev/null || true

echo -e "${GREEN}✅ HestiaCP removido${NC}"
echo ""

################################################################################
# PASSO 2: Instalar Nginx
################################################################################

echo -e "${YELLOW}📦 PASSO 2: Instalando Nginx...${NC}"

# Atualizar repositórios
apt-get update -qq

# Instalar Nginx
apt-get install -y nginx

# Parar Nginx temporariamente
systemctl stop nginx

echo -e "${GREEN}✅ Nginx instalado${NC}"
echo ""

################################################################################
# PASSO 3: Configurar Nginx como Reverse Proxy
################################################################################

echo -e "${YELLOW}⚙️  PASSO 3: Configurando Nginx...${NC}"

# Remover configuração padrão
rm -f /etc/nginx/sites-enabled/default

# Criar configuração para a aplicação
cat > /etc/nginx/sites-available/financaskvm << 'NGINX_CONFIG'
server {
    listen 80;
    server_name financaskvm.72.60.195.200.sslip.io;

    # Logs
    access_log /var/log/nginx/financaskvm-access.log;
    error_log /var/log/nginx/financaskvm-error.log;

    # Proxy para aplicação Node.js
    location / {
        proxy_pass http://127.0.0.1:3000;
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
        proxy_pass http://127.0.0.1:3000/api/health;
        access_log off;
    }
}
NGINX_CONFIG

# Ativar configuração
ln -sf /etc/nginx/sites-available/financaskvm /etc/nginx/sites-enabled/

# Testar configuração
nginx -t

# Iniciar Nginx
systemctl start nginx
systemctl enable nginx

echo -e "${GREEN}✅ Nginx configurado${NC}"
echo ""

################################################################################
# PASSO 4: Instalar Certbot e configurar SSL
################################################################################

echo -e "${YELLOW}🔒 PASSO 4: Instalando SSL (Let's Encrypt)...${NC}"

# Instalar Certbot
apt-get install -y certbot python3-certbot-nginx

# Obter certificado SSL
certbot --nginx \
    --non-interactive \
    --agree-tos \
    --email "$EMAIL" \
    --domains "$DOMAIN" \
    --redirect

echo -e "${GREEN}✅ SSL instalado e configurado${NC}"
echo ""

################################################################################
# PASSO 5: Configurar renovação automática do SSL
################################################################################

echo -e "${YELLOW}🔄 PASSO 5: Configurando renovação automática do SSL...${NC}"

# Testar renovação
certbot renew --dry-run

# Adicionar cron job para renovação automática (já vem por padrão)
systemctl enable certbot.timer
systemctl start certbot.timer

echo -e "${GREEN}✅ Renovação automática configurada${NC}"
echo ""

################################################################################
# PASSO 6: Configurar Firewall
################################################################################

echo -e "${YELLOW}🔥 PASSO 6: Configurando firewall...${NC}"

# Instalar UFW se não estiver instalado
apt-get install -y ufw

# Configurar regras
ufw --force reset
ufw default deny incoming
ufw default allow outgoing

# Permitir SSH
ufw allow 22/tcp comment 'SSH'

# Permitir HTTP e HTTPS
ufw allow 80/tcp comment 'HTTP'
ufw allow 443/tcp comment 'HTTPS'

# Permitir PostgreSQL apenas localmente (já está em 127.0.0.1)
# Não precisa abrir porta externa

# Ativar firewall
ufw --force enable

echo -e "${GREEN}✅ Firewall configurado${NC}"
echo ""

################################################################################
# PASSO 7: Criar script de backup automático
################################################################################

echo -e "${YELLOW}💾 PASSO 7: Configurando backup automático...${NC}"

# Criar diretório de backups
mkdir -p /root/backups/postgres
mkdir -p /root/backups/app

# Criar script de backup
cat > /root/backup-financaskvm.sh << 'BACKUP_SCRIPT'
#!/bin/bash

# Configurações
BACKUP_DIR="/root/backups"
POSTGRES_DIR="$BACKUP_DIR/postgres"
APP_DIR_BACKUP="$BACKUP_DIR/app"
APP_SOURCE="/root/financaskvm"
RETENTION_DAYS=7

# Data atual
DATE=$(date +%Y%m%d_%H%M%S)

# Backup do PostgreSQL
echo "🔄 Fazendo backup do PostgreSQL..."
PGPASSWORD="00Wab7mYk062ICGz0GFVKRD5D0sBj6vHiN41HGq5z6ONlEnlLVbI47lTpAwZKVt7" \
pg_dump -h 127.0.0.1 -U postgres -d postgres \
  -F c -f "$POSTGRES_DIR/financaskvm_$DATE.dump"

# Backup da aplicação (sem node_modules e .next)
echo "🔄 Fazendo backup da aplicação..."
tar -czf "$APP_DIR_BACKUP/financaskvm_$DATE.tar.gz" \
  -C "$APP_SOURCE" \
  --exclude=node_modules \
  --exclude=.next \
  --exclude=.git \
  .

# Remover backups antigos
echo "🧹 Removendo backups antigos (>$RETENTION_DAYS dias)..."
find "$POSTGRES_DIR" -name "*.dump" -mtime +$RETENTION_DAYS -delete
find "$APP_DIR_BACKUP" -name "*.tar.gz" -mtime +$RETENTION_DAYS -delete

# Mostrar tamanho dos backups
echo "✅ Backup concluído!"
echo "📊 Tamanho dos backups:"
du -sh "$POSTGRES_DIR"
du -sh "$APP_DIR_BACKUP"
BACKUP_SCRIPT

# Dar permissão de execução
chmod +x /root/backup-financaskvm.sh

# Adicionar ao crontab (3h da manhã, todos os dias)
(crontab -l 2>/dev/null | grep -v backup-financaskvm.sh; echo "0 3 * * * /root/backup-financaskvm.sh >> /var/log/backup-financaskvm.log 2>&1") | crontab -

# Fazer primeiro backup agora
/root/backup-financaskvm.sh

echo -e "${GREEN}✅ Backup automático configurado${NC}"
echo ""

################################################################################
# PASSO 8: Atualizar .env.production
################################################################################

echo -e "${YELLOW}⚙️  PASSO 8: Atualizando .env.production...${NC}"

# Fazer backup do .env.production
cp "$APP_DIR/.env.production" "$APP_DIR/.env.production.backup.$(date +%Y%m%d_%H%M%S)"

# Atualizar NEXTAUTH_URL para HTTPS
sed -i 's|NEXTAUTH_URL=.*|NEXTAUTH_URL=https://financaskvm.72.60.195.200.sslip.io|' "$APP_DIR/.env.production"

echo -e "${GREEN}✅ .env.production atualizado${NC}"
echo ""

################################################################################
# PASSO 9: Reiniciar aplicação PM2
################################################################################

echo -e "${YELLOW}🔄 PASSO 9: Reiniciando aplicação...${NC}"

# Reiniciar PM2
cd "$APP_DIR"
pm2 restart financaskvm || pm2 start npm --name financaskvm -- start

# Salvar configuração PM2
pm2 save

echo -e "${GREEN}✅ Aplicação reiniciada${NC}"
echo ""

################################################################################
# PASSO 10: Verificar instalação
################################################################################

echo -e "${YELLOW}🧪 PASSO 10: Verificando instalação...${NC}"
echo ""

# Verificar Nginx
if systemctl is-active --quiet nginx; then
    echo -e "${GREEN}✅ Nginx: Rodando${NC}"
else
    echo -e "${RED}❌ Nginx: Parado${NC}"
fi

# Verificar SSL
if certbot certificates 2>/dev/null | grep -q "$DOMAIN"; then
    echo -e "${GREEN}✅ SSL: Instalado${NC}"
else
    echo -e "${RED}❌ SSL: Não instalado${NC}"
fi

# Verificar PM2
if pm2 list | grep -q "financaskvm.*online"; then
    echo -e "${GREEN}✅ PM2: Rodando${NC}"
else
    echo -e "${RED}❌ PM2: Parado${NC}"
fi

# Verificar PostgreSQL
if systemctl is-active --quiet postgresql; then
    echo -e "${GREEN}✅ PostgreSQL: Rodando${NC}"
else
    echo -e "${RED}❌ PostgreSQL: Parado${NC}"
fi

# Verificar Firewall
if ufw status | grep -q "Status: active"; then
    echo -e "${GREEN}✅ Firewall: Ativo${NC}"
else
    echo -e "${RED}❌ Firewall: Inativo${NC}"
fi

# Verificar backup
if [ -f "/root/backup-financaskvm.sh" ]; then
    echo -e "${GREEN}✅ Backup: Configurado${NC}"
else
    echo -e "${RED}❌ Backup: Não configurado${NC}"
fi

echo ""

################################################################################
# CONCLUSÃO
################################################################################

echo -e "${BLUE}================================${NC}"
echo -e "${BLUE}✅ INSTALAÇÃO CONCLUÍDA!${NC}"
echo -e "${BLUE}================================${NC}"
echo ""
echo -e "${GREEN}🌐 Sua aplicação está disponível em:${NC}"
echo -e "   ${BLUE}https://financaskvm.72.60.195.200.sslip.io${NC}"
echo ""
echo -e "${GREEN}📊 Informações:${NC}"
echo -e "   • Nginx: Reverse proxy na porta 80/443"
echo -e "   • SSL: Let's Encrypt (renovação automática)"
echo -e "   • Backup: Diário às 3h da manhã"
echo -e "   • Retenção: 7 dias"
echo -e "   • Firewall: Ativo (SSH, HTTP, HTTPS)"
echo ""
echo -e "${GREEN}💾 Backups salvos em:${NC}"
echo -e "   • PostgreSQL: /root/backups/postgres/"
echo -e "   • Aplicação: /root/backups/app/"
echo ""
echo -e "${GREEN}🔧 Comandos úteis:${NC}"
echo -e "   • Ver logs Nginx: ${BLUE}tail -f /var/log/nginx/financaskvm-error.log${NC}"
echo -e "   • Ver logs PM2: ${BLUE}pm2 logs financaskvm${NC}"
echo -e "   • Renovar SSL: ${BLUE}certbot renew${NC}"
echo -e "   • Fazer backup: ${BLUE}/root/backup-financaskvm.sh${NC}"
echo -e "   • Status firewall: ${BLUE}ufw status${NC}"
echo ""
echo -e "${YELLOW}⚠️  IMPORTANTE:${NC}"
echo -e "   • Teste o acesso via HTTPS"
echo -e "   • Faça login na aplicação"
echo -e "   • Crie uma transação de teste"
echo -e "   • Verifique se os dados são salvos"
echo ""
echo -e "${GREEN}🎉 Pronto para produção!${NC}"
echo ""
