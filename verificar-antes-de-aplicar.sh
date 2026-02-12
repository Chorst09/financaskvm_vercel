#!/bin/bash

echo "🔍 VERIFICAÇÃO PRÉ-CONFIGURAÇÃO"
echo "================================"
echo ""

# Cores
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

APP_DIR="/root/financaskvm"

echo -e "${YELLOW}1️⃣ Verificando se a aplicação está rodando...${NC}"
if pm2 list | grep -q "financaskvm"; then
    echo -e "${GREEN}✅ Aplicação encontrada no PM2${NC}"
    pm2 list | grep financaskvm
else
    echo -e "${RED}❌ Aplicação não encontrada no PM2${NC}"
fi
echo ""

echo -e "${YELLOW}2️⃣ Verificando porta 3000...${NC}"
if netstat -tlnp | grep -q ":3000"; then
    echo -e "${GREEN}✅ Porta 3000 está em uso (aplicação rodando)${NC}"
    netstat -tlnp | grep :3000
else
    echo -e "${RED}❌ Porta 3000 não está em uso${NC}"
fi
echo ""

echo -e "${YELLOW}3️⃣ Verificando Nginx...${NC}"
if systemctl is-active --quiet nginx; then
    echo -e "${GREEN}✅ Nginx está rodando${NC}"
else
    echo -e "${RED}❌ Nginx não está rodando${NC}"
fi
echo ""

echo -e "${YELLOW}4️⃣ Verificando configuração atual do Nginx...${NC}"
if [ -f "/etc/nginx/conf.d/financaskvm.conf" ]; then
    echo -e "${YELLOW}⚠️  Arquivo financaskvm.conf já existe${NC}"
    echo "Conteúdo atual:"
    cat /etc/nginx/conf.d/financaskvm.conf
else
    echo -e "${GREEN}✅ Arquivo não existe (será criado)${NC}"
fi
echo ""

echo -e "${YELLOW}5️⃣ Verificando .env.production atual...${NC}"
if [ -f "$APP_DIR/.env.production" ]; then
    echo -e "${GREEN}✅ Arquivo .env.production encontrado${NC}"
    echo "NEXTAUTH_URL atual:"
    grep NEXTAUTH_URL "$APP_DIR/.env.production"
else
    echo -e "${RED}❌ Arquivo .env.production não encontrado${NC}"
fi
echo ""

echo -e "${YELLOW}6️⃣ Testando conexão na porta 3000...${NC}"
HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:3000 2>/dev/null)
if [ "$HTTP_CODE" = "200" ] || [ "$HTTP_CODE" = "307" ] || [ "$HTTP_CODE" = "301" ]; then
    echo -e "${GREEN}✅ Aplicação responde na porta 3000 (HTTP $HTTP_CODE)${NC}"
else
    echo -e "${RED}❌ Aplicação não responde na porta 3000 (HTTP $HTTP_CODE)${NC}"
fi
echo ""

echo -e "${YELLOW}7️⃣ Verificando usuários no banco...${NC}"
USER_COUNT=$(PGPASSWORD="00Wab7mYk062ICGz0GFVKRD5D0sBj6vHiN41HGq5z6ONlEnlLVbI47lTpAwZKVt7" psql -h 127.0.0.1 -U postgres -d postgres -t -c "SELECT COUNT(*) FROM \"User\";" 2>/dev/null | xargs)

if [ -n "$USER_COUNT" ] && [ "$USER_COUNT" -gt 0 ]; then
    echo -e "${GREEN}✅ Banco tem $USER_COUNT usuário(s)${NC}"
    echo "Usuários cadastrados:"
    PGPASSWORD="00Wab7mYk062ICGz0GFVKRD5D0sBj6vHiN41HGq5z6ONlEnlLVbI47lTpAwZKVt7" psql -h 127.0.0.1 -U postgres -d postgres -c "SELECT email, name, status FROM \"User\" LIMIT 5;"
else
    echo -e "${RED}❌ Nenhum usuário encontrado no banco${NC}"
fi
echo ""

echo "================================"
echo -e "${GREEN}✅ VERIFICAÇÃO CONCLUÍDA!${NC}"
echo ""
echo "📝 Próximos passos:"
echo "   1. Se tudo estiver OK acima, execute: bash configurar-sem-porta.sh"
echo "   2. Ou use o comando do arquivo EXECUTAR_ESTE_AGORA.md"
echo ""
