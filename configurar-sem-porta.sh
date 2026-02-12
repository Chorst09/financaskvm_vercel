#!/bin/bash

echo "🔧 CONFIGURANDO ACESSO SEM PORTA 3000"
echo "======================================"
echo ""

# Cores
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

APP_DIR="/root/financaskvm"

echo -e "${YELLOW}1️⃣ Configurando Nginx...${NC}"

# Criar configuração do Nginx
cat > /etc/nginx/conf.d/financaskvm.conf << 'EOF'
server {
    listen 80;
    server_name 72.60.195.200;
    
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
    }
}
EOF

echo -e "${GREEN}✅ Configuração Nginx criada${NC}"
echo ""

echo -e "${YELLOW}2️⃣ Testando configuração Nginx...${NC}"
nginx -t

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Configuração válida${NC}"
else
    echo -e "${RED}❌ Erro na configuração Nginx${NC}"
    exit 1
fi
echo ""

echo -e "${YELLOW}3️⃣ Recarregando Nginx...${NC}"
systemctl reload nginx
echo -e "${GREEN}✅ Nginx recarregado${NC}"
echo ""

echo -e "${YELLOW}4️⃣ Atualizando .env.production...${NC}"
cd "$APP_DIR"

# Backup
cp .env.production .env.production.backup.$(date +%s)

# Atualizar NEXTAUTH_URL para remover a porta
sed -i 's|NEXTAUTH_URL=.*|NEXTAUTH_URL=http://72.60.195.200|' .env.production

echo -e "${GREEN}✅ Nova configuração:${NC}"
grep NEXTAUTH_URL .env.production
echo ""

echo -e "${YELLOW}5️⃣ Reiniciando aplicação...${NC}"
pm2 restart financaskvm
sleep 3
echo -e "${GREEN}✅ Aplicação reiniciada${NC}"
echo ""

echo -e "${YELLOW}6️⃣ Verificando status...${NC}"
pm2 list
echo ""

echo -e "${YELLOW}7️⃣ Testando conexão...${NC}"
echo "Testando porta 3000 (interna):"
curl -I http://127.0.0.1:3000 2>&1 | head -3
echo ""
echo "Testando porta 80 (externa):"
curl -I http://127.0.0.1 2>&1 | head -3
echo ""

echo "======================================"
echo -e "${GREEN}✅ CONFIGURAÇÃO CONCLUÍDA!${NC}"
echo ""
echo "📝 Agora acesse:"
echo -e "${GREEN}   http://72.60.195.200${NC}"
echo ""
echo "🔑 Credenciais:"
echo "   Email: admin@financaszen.com"
echo "   Senha: Admin@123"
echo ""
echo "💡 A porta 3000 não é mais necessária!"
echo ""
