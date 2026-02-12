#!/bin/bash

echo "🧪 TESTE DE LOGIN EM PRODUÇÃO"
echo "=============================="
echo ""

# Cores
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

APP_DIR="/root/financaskvm"

echo -e "${YELLOW}1️⃣ Verificando configuração...${NC}"
echo "NEXTAUTH_URL:"
grep NEXTAUTH_URL "$APP_DIR/.env.production"
echo ""

echo -e "${YELLOW}2️⃣ Verificando status da aplicação...${NC}"
pm2 list | grep financaskvm
echo ""

echo -e "${YELLOW}3️⃣ Testando página inicial (porta 80)...${NC}"
HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1 2>/dev/null)
echo "HTTP Status: $HTTP_CODE"
if [ "$HTTP_CODE" = "200" ] || [ "$HTTP_CODE" = "307" ] || [ "$HTTP_CODE" = "301" ]; then
    echo -e "${GREEN}✅ Página inicial acessível${NC}"
else
    echo -e "${RED}❌ Erro ao acessar página inicial${NC}"
fi
echo ""

echo -e "${YELLOW}4️⃣ Testando página de login...${NC}"
HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1/auth/signin 2>/dev/null)
echo "HTTP Status: $HTTP_CODE"
if [ "$HTTP_CODE" = "200" ]; then
    echo -e "${GREEN}✅ Página de login acessível${NC}"
else
    echo -e "${RED}❌ Erro ao acessar página de login${NC}"
fi
echo ""

echo -e "${YELLOW}5️⃣ Testando API de autenticação...${NC}"
HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1/api/auth/csrf 2>/dev/null)
echo "HTTP Status: $HTTP_CODE"
if [ "$HTTP_CODE" = "200" ]; then
    echo -e "${GREEN}✅ API de autenticação respondendo${NC}"
else
    echo -e "${RED}❌ Erro na API de autenticação${NC}"
fi
echo ""

echo -e "${YELLOW}6️⃣ Verificando logs recentes...${NC}"
echo "Últimas 10 linhas do log:"
pm2 logs financaskvm --lines 10 --nostream
echo ""

echo -e "${YELLOW}7️⃣ Verificando usuário admin no banco...${NC}"
ADMIN_EXISTS=$(PGPASSWORD="00Wab7mYk062ICGz0GFVKRD5D0sBj6vHiN41HGq5z6ONlEnlLVbI47lTpAwZKVt7" psql -h 127.0.0.1 -U postgres -d postgres -t -c "SELECT COUNT(*) FROM \"User\" WHERE email='admin@financaszen.com';" 2>/dev/null | xargs)

if [ "$ADMIN_EXISTS" = "1" ]; then
    echo -e "${GREEN}✅ Usuário admin existe${NC}"
    echo "Detalhes:"
    PGPASSWORD="00Wab7mYk062ICGz0GFVKRD5D0sBj6vHiN41HGq5z6ONlEnlLVbI47lTpAwZKVt7" psql -h 127.0.0.1 -U postgres -d postgres -c "SELECT email, name, status, \"licenseStatus\" FROM \"User\" WHERE email='admin@financaszen.com';"
else
    echo -e "${RED}❌ Usuário admin não encontrado${NC}"
    echo "Execute: cd $APP_DIR && npm run seed"
fi
echo ""

echo "=============================="
echo -e "${GREEN}✅ TESTE CONCLUÍDO!${NC}"
echo ""
echo "📝 Para testar o login manualmente:"
echo "   1. Acesse: http://72.60.195.200"
echo "   2. Email: admin@financaszen.com"
echo "   3. Senha: Admin@123"
echo ""
echo "🔍 Se o login falhar, verifique:"
echo "   - Os logs acima"
echo "   - Se o usuário admin existe"
echo "   - Se a senha está correta no banco"
echo ""
