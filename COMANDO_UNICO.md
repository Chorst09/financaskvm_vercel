# ⚡ COMANDO ÚNICO - Copie e Cole no Servidor

## 🎯 Execute este comando ÚNICO no servidor KVM

**IMPORTANTE:** Execute no servidor, não no seu Mac!

```bash
ssh root@72.60.195.200
```

Depois que conectar, cole este comando completo:

```bash
cat > /root/configurar-pos-hestiacp.sh << 'EOF_SCRIPT'
#!/bin/bash

################################################################################
# Script: Configuração Pós-Instalação HestiaCP
# Descrição: Configura Nginx, SSL, Backup e integra com aplicação existente
# Data: 11 de Fevereiro de 2026
################################################################################

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

DOMAIN="financaskvm.72.60.195.200.sslip.io"
EMAIL="chorstconsult@gmail.com"
APP_PORT="3000"
APP_DIR="/root/financaskvm"
DB_PASSWORD="00Wab7mYk062ICGz0GFVKRD5D0sBj6vHiN41HGq5z6ONlEnlLVbI47lTpAwZKVt7"

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}CONFIGURAÇÃO PÓS-INSTALAÇÃO HESTIACP${NC}"
echo -e "${BLUE}========================================${NC}"
echo ""

if [ "$EUID" -ne 0 ]; then 
    echo -e "${RED}❌ Este script deve ser executado como root${NC}"
    exit 1
fi

################################################################################
# FASE 1: BACKUP PREVENTIVO
################################################################################

echo -e "${YELLOW}💾 FASE 1: Fazendo backup preventivo...${NC}"

mkdir -p /root/backups-migracao/{postgres,app,configs}

echo "  → Backup do PostgreSQL..."
PGPASSWORD="$DB_PASSWORD" \
pg_dump -h 127.0.0.1 -U postgres -d postgres \
  -F c -f "/root/backups-migracao/postgres/pre_config_$(date +%Y%m%d_%H%M%S).dump"

echo "  → Backup da aplicação..."
tar -czf "/root/backups-migracao/app/pre_config_$(date +%Y%m%d_%H%M%S).tar.gz" \
  -C "$APP_DIR" \
  --exclude=node_modules \
  --exclude=.next \
  --exclude=.git \
  . 2>/dev/null || true

echo "  → Backup das configurações..."
cp "$APP_DIR/.env.production" "/root/backups-migracao/configs/.env.production.$(date +%Y%m%d_%H%M%S)" 2>/dev/null || true

echo -e "${GREEN}✅ Backups criados em /root/backups-migracao/${NC}"
echo ""

################################################################################
# FASE 2: CONFIGURAR NGINX
################################################################################

echo -e "${YELLOW}⚙️  FASE 2: Configurando Nginx...${NC}"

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

nginx -t
systemctl reload nginx

echo -e "${GREEN}✅ Nginx configurado${NC}"
echo ""

################################################################################
# FASE 3: INSTALAR SSL
################################################################################

echo -e "${YELLOW}🔒 FASE 3: Instalando SSL (Let's Encrypt)...${NC}"

if ! command -v certbot &> /dev/null; then
    echo "  → Instalando Certbot..."
    apt-get update -qq
    apt-get install -y certbot python3-certbot-nginx
fi

echo "  → Obtendo certificado SSL..."
certbot --nginx \
    --non-interactive \
    --agree-tos \
    --email "$EMAIL" \
    --domains "$DOMAIN" \
    --redirect

certbot certificates

echo -e "${GREEN}✅ SSL instalado e configurado${NC}"
echo ""

################################################################################
# FASE 4: ATUALIZAR .ENV.PRODUCTION
################################################################################

echo -e "${YELLOW}⚙️  FASE 4: Atualizando .env.production...${NC}"

sed -i 's|NEXTAUTH_URL=.*|NEXTAUTH_URL=https://financaskvm.72.60.195.200.sslip.io|' "$APP_DIR/.env.production"

echo "  → NEXTAUTH_URL atualizado:"
grep NEXTAUTH_URL "$APP_DIR/.env.production"

echo -e "${GREEN}✅ .env.production atualizado${NC}"
echo ""

################################################################################
# FASE 5: CONFIGURAR BACKUP AUTOMÁTICO
################################################################################

echo -e "${YELLOW}💾 FASE 5: Configurando backup automático...${NC}"

mkdir -p /root/backups/{postgres,app}

cat > /root/backup-financaskvm.sh << 'BACKUP_SCRIPT'
#!/bin/bash

BACKUP_DIR="/root/backups"
DATE=$(date +%Y%m%d_%H%M%S)
RETENTION_DAYS=7

echo "🔄 Backup PostgreSQL..."
PGPASSWORD="00Wab7mYk062ICGz0GFVKRD5D0sBj6vHiN41HGq5z6ONlEnlLVbI47lTpAwZKVt7" \
pg_dump -h 127.0.0.1 -U postgres -d postgres \
  -F c -f "$BACKUP_DIR/postgres/financaskvm_$DATE.dump"

echo "🔄 Backup aplicação..."
tar -czf "$BACKUP_DIR/app/financaskvm_$DATE.tar.gz" \
  -C /root/financaskvm \
  --exclude=node_modules \
  --exclude=.next \
  --exclude=.git \
  .

find "$BACKUP_DIR/postgres" -name "*.dump" -mtime +$RETENTION_DAYS -delete
find "$BACKUP_DIR/app" -name "*.tar.gz" -mtime +$RETENTION_DAYS -delete

echo "✅ Backup concluído: $(date)"
du -sh "$BACKUP_DIR/postgres" "$BACKUP_DIR/app"
BACKUP_SCRIPT

chmod +x /root/backup-financaskvm.sh

(crontab -l 2>/dev/null | grep -v backup-financaskvm.sh; \
 echo "0 3 * * * /root/backup-financaskvm.sh >> /var/log/backup-financaskvm.log 2>&1") | crontab -

echo "  → Executando primeiro backup..."
/root/backup-financaskvm.sh

echo -e "${GREEN}✅ Backup automático configurado (diário às 3h)${NC}"
echo ""

################################################################################
# FASE 6: CONFIGURAR FIREWALL
################################################################################

echo -e "${YELLOW}🔥 FASE 6: Configurando firewall...${NC}"

if ! command -v ufw &> /dev/null; then
    echo "  → Instalando UFW..."
    apt-get install -y ufw
fi

ufw --force reset
ufw default deny incoming
ufw default allow outgoing

ufw allow 22/tcp comment 'SSH'
ufw allow 80/tcp comment 'HTTP'
ufw allow 443/tcp comment 'HTTPS'
ufw allow 8083/tcp comment 'HestiaCP'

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
echo "📊 Status dos Serviços:"
echo ""

systemctl is-active --quiet nginx && echo -e "  ${GREEN}✅ Nginx: Rodando${NC}" || echo -e "  ${RED}❌ Nginx: Parado${NC}"
systemctl is-active --quiet hestia && echo -e "  ${GREEN}✅ HestiaCP: Rodando${NC}" || echo -e "  ${RED}❌ HestiaCP: Parado${NC}"
pm2 list | grep -q "financaskvm.*online" && echo -e "  ${GREEN}✅ PM2: Rodando${NC}" || echo -e "  ${RED}❌ PM2: Parado${NC}"
systemctl is-active --quiet postgresql && echo -e "  ${GREEN}✅ PostgreSQL: Rodando${NC}" || echo -e "  ${RED}❌ PostgreSQL: Parado${NC}"
certbot certificates 2>/dev/null | grep -q "$DOMAIN" && echo -e "  ${GREEN}✅ SSL: Instalado${NC}" || echo -e "  ${RED}❌ SSL: Não instalado${NC}"
ufw status | grep -q "Status: active" && echo -e "  ${GREEN}✅ Firewall: Ativo${NC}" || echo -e "  ${RED}❌ Firewall: Inativo${NC}"
[ -f "/root/backup-financaskvm.sh" ] && echo -e "  ${GREEN}✅ Backup: Configurado${NC}" || echo -e "  ${RED}❌ Backup: Não configurado${NC}"

echo ""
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
echo -e "${GREEN}🎉 Pronto para produção!${NC}"
echo ""
EOF_SCRIPT

chmod +x /root/configurar-pos-hestiacp.sh && bash /root/configurar-pos-hestiacp.sh
```

---

## 📋 RESUMO:

1. **Conecte ao servidor:** `ssh root@72.60.195.200`
2. **Cole o comando acima** (todo o bloco)
3. **Aguarde 5-10 minutos**
4. **Teste:** `https://financaskvm.72.60.195.200.sslip.io`

O comando cria o script e executa automaticamente!
