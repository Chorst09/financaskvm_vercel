#!/bin/bash

echo "🚀 DEPLOY PARA PRODUÇÃO"
echo "======================="
echo ""

# Cores
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

# Verificar se está no Mac
if [[ "$OSTYPE" != "darwin"* ]]; then
    echo -e "${RED}❌ Este script deve ser executado no Mac${NC}"
    exit 1
fi

# Verificar se tem mudanças não commitadas
if [[ -n $(git status -s) ]]; then
    echo -e "${YELLOW}⚠️  Você tem mudanças não commitadas${NC}"
    echo ""
    git status -s
    echo ""
    read -p "Deseja fazer commit agora? (s/n) " -n 1 -r
    echo ""
    if [[ $REPLY =~ ^[Ss]$ ]]; then
        read -p "Mensagem do commit: " commit_msg
        git add .
        git commit -m "$commit_msg"
        git push origin main
    else
        echo -e "${RED}❌ Deploy cancelado${NC}"
        exit 1
    fi
fi

echo -e "${YELLOW}1️⃣ Fazendo push para o repositório...${NC}"
git push origin main

echo ""
echo -e "${YELLOW}2️⃣ Conectando ao servidor e fazendo deploy...${NC}"
ssh root@72.60.195.200 << 'ENDSSH'
cd /root/financaskvm

echo "📥 Baixando código atualizado..."
git pull origin main

echo "📦 Instalando dependências..."
npm install

echo "🔨 Fazendo build..."
npm run build

echo "🔄 Reiniciando aplicação..."
pm2 restart financaskvm

echo ""
echo "✅ Deploy concluído!"
echo ""
echo "📊 Status da aplicação:"
pm2 list | grep financaskvm

echo ""
echo "🌐 Acesse: http://72.60.195.200"
ENDSSH

echo ""
echo -e "${GREEN}✅ DEPLOY CONCLUÍDO COM SUCESSO!${NC}"
echo ""
echo "Para ver os logs:"
echo "  ssh root@72.60.195.200"
echo "  pm2 logs financaskvm"
