#!/bin/bash

# Script para configurar SSL/TLS com Certbot
# Uso: ./setup-ssl.sh seu-dominio.com

set -e

if [ -z "$1" ]; then
    echo "Uso: ./setup-ssl.sh seu-dominio.com"
    exit 1
fi

DOMAIN=$1
EMAIL=${2:-admin@$DOMAIN}

echo "🔐 Configurando SSL/TLS para $DOMAIN"
echo "📧 Email: $EMAIL"
echo ""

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

# 1. Verificar se Certbot está instalado
echo "📋 Verificando pré-requisitos..."

if ! command -v certbot &> /dev/null; then
    print_warning "Certbot não está instalado. Instalando..."
    sudo apt-get update
    sudo apt-get install -y certbot python3-certbot-nginx
fi
print_step "Certbot disponível"

if ! command -v nginx &> /dev/null; then
    print_error "Nginx não está instalado"
    exit 1
fi
print_step "Nginx disponível"

# 2. Verificar se Nginx está rodando
echo ""
echo "⚙️  Verificando Nginx..."

if ! sudo systemctl is-active --quiet nginx; then
    print_warning "Nginx não está rodando. Iniciando..."
    sudo systemctl start nginx
fi
print_step "Nginx está rodando"

# 3. Criar diretório para validação Let's Encrypt
echo ""
echo "📁 Preparando diretórios..."

sudo mkdir -p /var/www/certbot
print_step "Diretório de validação criado"

# 4. Obter certificado
echo ""
echo "🔑 Obtendo certificado SSL..."

sudo certbot certonly \
    --webroot \
    -w /var/www/certbot \
    -d $DOMAIN \
    --email $EMAIL \
    --agree-tos \
    --non-interactive \
    --expand

if [ $? -eq 0 ]; then
    print_step "Certificado obtido com sucesso"
else
    print_error "Falha ao obter certificado"
    exit 1
fi

# 5. Configurar renovação automática
echo ""
echo "🔄 Configurando renovação automática..."

# Criar script de renovação
sudo tee /etc/letsencrypt/renewal-hooks/post/nginx-reload.sh > /dev/null << 'EOF'
#!/bin/bash
systemctl reload nginx
EOF

sudo chmod +x /etc/letsencrypt/renewal-hooks/post/nginx-reload.sh

# Adicionar cron job para renovação
(sudo crontab -l 2>/dev/null | grep -v "certbot renew"; echo "0 3 * * * certbot renew --quiet --post-hook 'systemctl reload nginx'") | sudo crontab -

print_step "Renovação automática configurada"

# 6. Atualizar Nginx
echo ""
echo "🔧 Atualizando configuração Nginx..."

# Criar configuração Nginx se não existir
if [ ! -f /etc/nginx/sites-available/financaskvm ]; then
    print_warning "Criando configuração Nginx padrão..."
    
    sudo tee /etc/nginx/sites-available/financaskvm > /dev/null << EOF
# Redirect HTTP to HTTPS
server {
    listen 80;
    listen [::]:80;
    server_name $DOMAIN;
    
    location /.well-known/acme-challenge/ {
        root /var/www/certbot;
    }
    
    location / {
        return 301 https://\$host\$request_uri;
    }
}

# HTTPS Server
server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    
    server_name $DOMAIN;
    
    ssl_certificate /etc/letsencrypt/live/$DOMAIN/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/$DOMAIN/privkey.pem;
    
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 10m;
    
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-Frame-Options "DENY" always;
    
    access_log /var/log/nginx/financaskvm-access.log;
    error_log /var/log/nginx/financaskvm-error.log;
    
    gzip on;
    gzip_vary on;
    gzip_min_length 1000;
    gzip_types text/plain text/css text/xml text/javascript application/x-javascript application/xml+rss application/javascript application/json;
    
    client_max_body_size 100M;
    
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_cache_bypass \$http_upgrade;
    }
    
    location /_next/static/ {
        proxy_pass http://localhost:3000;
        proxy_cache_valid 200 365d;
        add_header Cache-Control "public, max-age=31536000, immutable";
    }
}
EOF
    
    print_step "Configuração Nginx criada"
fi

# Ativar site
if [ ! -L /etc/nginx/sites-enabled/financaskvm ]; then
    sudo ln -s /etc/nginx/sites-available/financaskvm /etc/nginx/sites-enabled/
    print_step "Site ativado"
fi

# Testar configuração
if sudo nginx -t; then
    print_step "Configuração Nginx válida"
else
    print_error "Erro na configuração Nginx"
    exit 1
fi

# Recarregar Nginx
sudo systemctl reload nginx
print_step "Nginx recarregado"

# 7. Verificar certificado
echo ""
echo "✅ Verificando certificado..."

sudo certbot certificates | grep -A 5 $DOMAIN

# 8. Resumo
echo ""
echo "════════════════════════════════════════"
echo -e "${GREEN}✓ SSL/TLS configurado com sucesso!${NC}"
echo "════════════════════════════════════════"
echo ""
echo "📊 Detalhes:"
echo "  Domínio: $DOMAIN"
echo "  Certificado: /etc/letsencrypt/live/$DOMAIN/fullchain.pem"
echo "  Chave privada: /etc/letsencrypt/live/$DOMAIN/privkey.pem"
echo "  Renovação automática: Ativada"
echo ""
echo "🔗 Teste seu certificado:"
echo "  https://$DOMAIN"
echo ""
echo "📋 Verificar status:"
echo "  sudo certbot certificates"
echo ""
echo "🔄 Renovar manualmente:"
echo "  sudo certbot renew"
echo ""
echo "📝 Logs:"
echo "  Nginx: sudo tail -f /var/log/nginx/financaskvm-error.log"
echo "  Certbot: sudo tail -f /var/log/letsencrypt/letsencrypt.log"
