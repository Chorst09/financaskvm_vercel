#!/bin/bash

echo "🔧 CORRIGINDO LOGIN - EXECUTAR NO SERVIDOR"
echo "=========================================="
echo ""

# Cores
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

APP_DIR="/root/financaskvm"

echo -e "${YELLOW}1️⃣ Verificando URL atual...${NC}"
cd "$APP_DIR"
grep NEXTAUTH_URL .env.production
echo ""

echo -e "${YELLOW}2️⃣ Corrigindo NEXTAUTH_URL...${NC}"
# Backup
cp .env.production .env.production.backup.$(date +%s)

# Corrigir para incluir a porta 3000
sed -i 's|NEXTAUTH_URL=.*|NEXTAUTH_URL=http://72.60.195.200:3000|' .env.production

echo -e "${GREEN}✅ Nova configuração:${NC}"
grep NEXTAUTH_URL .env.production
echo ""

echo -e "${YELLOW}3️⃣ Verificando código de autenticação...${NC}"
if [ -f "src/lib/auth.ts" ]; then
    echo "Arquivo auth.ts encontrado"
    # Verificar se tem trustHost
    if grep -q "trustHost: true" src/lib/auth.ts; then
        echo "✅ trustHost já está configurado"
    else
        echo "⚠️  Adicionando trustHost: true"
        # Fazer backup
        cp src/lib/auth.ts src/lib/auth.ts.backup.$(date +%s)
        
        # Adicionar trustHost após a linha do secret
        sed -i '/secret: process.env.NEXTAUTH_SECRET/a\  trustHost: true,' src/lib/auth.ts
        echo "✅ trustHost adicionado"
    fi
fi
echo ""

echo -e "${YELLOW}4️⃣ Reiniciando aplicação...${NC}"
pm2 restart financaskvm
sleep 3
pm2 list
echo ""

echo -e "${YELLOW}5️⃣ Testando conexão...${NC}"
curl -I http://127.0.0.1:3000 2>&1 | head -5
echo ""

echo "=========================================="
echo -e "${GREEN}✅ CORREÇÃO CONCLUÍDA!${NC}"
echo ""
echo "📝 Agora acesse:"
echo "   http://72.60.195.200:3000"
echo ""
echo "🔑 Use as credenciais:"
echo "   Email: admin@financaszen.com"
echo "   Senha: Admin@123"
echo ""
