#!/bin/bash

################################################################################
# Script: Configuração Pós-Instalação HestiaCP
# Descrição: Configura Nginx, SSL, Backup e integra com aplicação existente
# Data: 11 de Fevereiro de 2026
################################################################################

set -e  # Parar em caso de erro

# Cores
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# Configurações
DOMAIN="financaskvm.72.60.195.200.sslip.io"
EMAIL="chorstconsult@gmail.com"
APP_PORT="3000"
APP_DIR="/root/financaskvm"
DB_PASSWORD="00Wab7mYk062ICGz0GFVKRD5D0sBj6vHiN41HGq5z6ONlEnlLVbI47lTpAwZKVt7"

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}CONFIGURAÇÃO PÓS-INSTALAÇÃO HESTIACP${NC}"
echo -e "${BLUE}========================================${NC}"
echo ""

# Verificar se é root
if [ "$EUID" -ne 0 ]; then 
    echo -e "${RED}❌ Este script deve ser executado como root${NC}"
    exit 1
fi

################################################################################
# FASE 1: BACKUP PREVENTIVO
################################################################################

echo -e "${YELLOW}💾 FASE 1: Fazendo backup preventivo...${NC}"

mkdir -p /root/backups-migracao/{postgres,app,configs}

# Backup PostgreSQL
echo "  → Backup do PostgreSQL..."
PGPASSWORD="$DB_PASSWORD" \
pg_dump -h 127.0.0.1 -U postgres -d postgres \
  -F c -f "/root/backups-migracao/postgres/pre_config_$(date +%Y%m%d_%H%M%S).dump"

# Backup aplicação
echo "  → Backup da aplicação..."
tar -czf "/root/backups-migracao/app/pre_config_$(date +%Y%m%d_%H%M%S).tar.gz" \
  -C "$APP_DIR" \
  --exclude=node_modules \
  --exclude=.next \
  --exclude=.git \
  . 2>/dev/null || true

# Backup configs
echo "  → Backup das configurações..."
cp "$APP_DIR/.env.production" "/root/backups-migracao/configs/.env.production.$(date +%Y%m%d_%H%M%S)" 2>/dev/null || true

echo -e "${GREEN}✅ Backups criados em /root/backups-migracao/${NC}"
echo ""

################################################################################
# FASE 2: CONFIGURAR NGINX
################################################################################

echo -e "${YELLOW}⚙️  FASE 2: Configurando Nginx...${NC}"

# Criar configuração Nginx
cat > /etc/nginx/conf.d/financaskvm-proxy.conf << 'NGINX_CONFIG'
server {
    listen 80;
    server_name financaskvm.72.60.195.200.sslip.io;

    access_log /var/log/nginx/financaskvm-access.log;
    error_log /var/log/nginx/financaskvm-error.log;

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
        
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }

    location /api/health {
        proxy_pass http://127.0.0.1:3000/api/health;
        access_log off;
    }
}
NGINX_CONFIG

# Testar configuração
nginx -t

# Recarregar Nginx
systemctl reload nginx

echo -e "${GREEN}✅ Nginx configurado${NC}"
echo ""

################################################################################
# FASE 3: INSTALAR SSL
################################################################################

echo -e "${YELLOW}🔒 FASE 3: Instalando SSL (Let's Encrypt)...${NC}"

# Verificar se certbot está instalado
if ! command -v certbot &> /dev/null; then
    echo "  → Instalando Certbot..."
    apt-get update -qq
    apt-get install -y certbot python3-certbot-nginx
fi

# Obter certificado SSL
echo "  → Obtendo certificado SSL..."
certbot --nginx \
    --non-interactive \
    --agree-tos \
    --email "$EMAIL" \
    --domains "$DOMAIN" \
    --redirect

# Verificar certificado
certbot certificates

echo -e "${GREEN}✅ SSL instalado e configurado${NC}"
echo ""

################################################################################
# FASE 4: ATUALIZAR .ENV.PRODUCTION
################################################################################

echo -e "${YELLOW}⚙️  FASE 4: Atualizando .env.production...${NC}"

# Atualizar NEXTAUTH_URL para HTTPS
sed -i 's|NEXTAUTH_URL=.*|NEXTAUTH_URL=https://financaskvm.72.60.195.200.sslip.io|' "$APP_DIR/.env.production"

# Verificar mudança
echo "  → NEXTAUTH_URL atualizado:"
grep NEXTAUTH_URL "$APP_DIR/.env.production"

echo -e "${GREEN}✅ .env.production atualizado${NC}"
echo ""

################################################################################
# FASE 5: CONFIGURAR BACKUP AUTOMÁTICO
################################################################################

echo -e "${YELLOW}💾 FASE 5: Configurando backup automático...${NC}"

# Criar diretórios
mkdir -p /root/backups/{postgres,app}

# Criar script de backup
cat > /root/backup-financaskvm.sh << 'BACKUP_SCRIPT'
#!/bin/bash

BACKUP_DIR="/root/backups"
DATE=$(date +%Y%m%d_%H%M%S)
RETENTION_DAYS=7

# Backup PostgreSQL
echo "🔄 Backup PostgreSQL..."
PGPASSWORD="00Wab7mYk062ICGz0GFVKRD5D0sBj6vHiN41HGq5z6ONlEnlLVbI47lTpAwZKVt7" \
pg_dump -h 127.0.0.1 -U postgres -d postgres \
  -F c -f "$BACKUP_DIR/postgres/financaskvm_$DATE.dump"

# Backup aplicação
echo "🔄 Backup aplicação..."
tar -czf "$BACKUP_DIR/app/financaskvm_$DATE.tar.gz" \
  -C /root/financaskvm \
  --exclude=node_modules \
  --exclude=.next \
  --exclude=.git \
  .

# Remover backups antigos
find "$BACKUP_DIR/postgres" -name "*.dump" -mtime +$RETENTION_DAYS -delete
find "$BACKUP_DIR/app" -name "*.tar.gz" -mtime +$RETENTION_DAYS -delete

echo "✅ Backup concluído: $(date)"
du -sh "$BACKUP_DIR/postgres" "$BACKUP_DIR/app"
BACKUP_SCRIPT

chmod +x /root/backup-financaskvm.sh

# Adicionar ao crontab (3h da manhã)
(crontab -l 2>/dev/null | grep -v backup-financaskvm.sh; \
 echo "0 3 * * * /root/backup-financaskvm.sh >> /var/log/backup-financaskvm.log 2>&1") | crontab -

# Fazer primeiro backup
echo "  → Executando primeiro backup..."
/root/backup-financaskvm.sh

echo -e "${GREEN}✅ Backup automático configurado (diário às 3h)${NC}"
echo ""

################################################################################
# FASE 6: CONFIGURAR FIREWALL
################################################################################

echo -e "${YELLOW}🔥 FASE 6: Configurando firewall...${NC}"

# Verificar se UFW está instalado
if ! command -v ufw &> /dev/null; then
    echo "  → Instalando UFW..."
    apt-get install -y ufw
fi

# Configurar regras
ufw --force reset
ufw default deny incoming
ufw default allow outgoing

ufw allow 22/tcp comment 'SSH'
ufw allow 80/tcp comment 'HTTP'
ufw allow 443/tcp comment 'HTTPS'
ufw allow 8083/tcp comment 'HestiaCP'

# Ativar firewall
ufw --force enable

echo -e "${GREEN}✅ Firewall configurado${NC}"
echo ""

################################################################################
# FASE 7: REINICIAR APLICAÇÃO
################################################################################

echo -e "${YELLOW}🔄 FASE 7: Reiniciando aplicação...${NC}"

cd "$APP_DIR"
pm2 restart financaskvm || pm2 start npm --name financaskvm -- start
pm2 save

echo -e "${GREEN}✅ Aplicação reiniciada${NC}"
echo ""

################################################################################
# FASE 8: VERIFICAÇÃO FINAL
################################################################################

echo -e "${YELLOW}🧪 FASE 8: Verificando instalação...${NC}"
echo ""

# Verificar serviços
echo "📊 Status dos Serviços:"
echo ""

if systemctl is-active --quiet nginx; then
    echo -e "  ${GREEN}✅ Nginx: Rodando${NC}"
else
    echo -e "  ${RED}❌ Nginx: Parado${NC}"
fi

if systemctl is-active --quiet hestia; then
    echo -e "  ${GREEN}✅ HestiaCP: Rodando${NC}"
else
    echo -e "  ${RED}❌ HestiaCP: Parado${NC}"
fi

if pm2 list | grep -q "financaskvm.*online"; then
    echo -e "  ${GREEN}✅ PM2: Rodando${NC}"
else
    echo -e "  ${RED}❌ PM2: Parado${NC}"
fi

if systemctl is-active --quiet postgresql; then
    echo -e "  ${GREEN}✅ PostgreSQL: Rodando${NC}"
else
    echo -e "  ${RED}❌ PostgreSQL: Parado${NC}"
fi

if certbot certificates 2>/dev/null | grep -q "$DOMAIN"; then
    echo -e "  ${GREEN}✅ SSL: Instalado${NC}"
else
    echo -e "  ${RED}❌ SSL: Não instalado${NC}"
fi

if ufw status | grep -q "Status: active"; then
    echo -e "  ${GREEN}✅ Firewall: Ativo${NC}"
else
    echo -e "  ${RED}❌ Firewall: Inativo${NC}"
fi

if [ -f "/root/backup-financaskvm.sh" ]; then
    echo -e "  ${GREEN}✅ Backup: Configurado${NC}"
else
    echo -e "  ${RED}❌ Backup: Não configurado${NC}"
fi

echo ""

################################################################################
# CONCLUSÃO
################################################################################

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}✅ CONFIGURAÇÃO CONCLUÍDA!${NC}"
echo -e "${BLUE}========================================${NC}"
echo ""
echo -e "${GREEN}🌐 Sua aplicação está disponível em:${NC}"
echo -e "   ${BLUE}https://financaskvm.72.60.195.200.sslip.io${NC}"
echo ""
echo -e "${GREEN}🖥️  Painel HestiaCP:${NC}"
echo -e "   ${BLUE}https://72.60.195.200:8083${NC}"
echo ""
echo -e "${GREEN}📊 Informações:${NC}"
echo -e "   • Nginx: Reverse proxy configurado"
echo -e "   • SSL: Let's Encrypt (renovação automática)"
echo -e "   • Backup: Diário às 3h (retenção 7 dias)"
echo -e "   • Firewall: Ativo (SSH, HTTP, HTTPS, HestiaCP)"
echo ""
echo -e "${GREEN}💾 Backups:${NC}"
echo -e "   • PostgreSQL: /root/backups/postgres/"
echo -e "   • Aplicação: /root/backups/app/"
echo -e "   • Migração: /root/backups-migracao/"
echo ""
echo -e "${GREEN}🔧 Próximos passos:${NC}"
echo -e "   1. Acesse: ${BLUE}https://financaskvm.72.60.195.200.sslip.io${NC}"
echo -e "   2. Verifique o cadeado SSL 🔒"
echo -e "   3. Faça login na aplicação"
echo -e "   4. Crie uma transação de teste"
echo -e "   5. Verifique se os dados são salvos"
echo ""
echo -e "${YELLOW}⚠️  Comandos úteis:${NC}"
echo -e "   • Ver logs: ${BLUE}pm2 logs financaskvm${NC}"
echo -e "   • Status PM2: ${BLUE}pm2 list${NC}"
echo -e "   • Logs Nginx: ${BLUE}tail -f /var/log/nginx/financaskvm-error.log${NC}"
echo -e "   • Fazer backup: ${BLUE}/root/backup-financaskvm.sh${NC}"
echo ""
echo -e "${GREEN}🎉 Pronto para produção!${NC}"
echo ""
