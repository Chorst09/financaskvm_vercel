#!/bin/bash

echo "=== DEPLOY FINANCASKVM ==="
echo ""

# Encontrar onde a aplicação está rodando
APP_DIR=$(pm2 info financaskvm 2>/dev/null | grep "cwd" | awk '{print $NF}' | head -1)

if [ -z "$APP_DIR" ]; then
    echo "❌ Não foi possível encontrar o diretório da aplicação"
    echo "Procurando manualmente..."
    
    # Procurar por package.json
    APP_DIR=$(find / -name "package.json" -path "*/financaskvm/*" -type f 2>/dev/null | head -1 | xargs dirname)
fi

if [ -z "$APP_DIR" ]; then
    echo "❌ Diretório não encontrado!"
    exit 1
fi

echo "✓ Diretório encontrado: $APP_DIR"
echo ""

cd "$APP_DIR" || exit 1

echo "1. Puxando código do GitHub..."
git pull origin main

echo ""
echo "2. Instalando dependências..."
npm install --production

echo ""
echo "3. Gerando Prisma..."
npx prisma generate

echo ""
echo "4. Construindo aplicação..."
npm run build

echo ""
echo "5. Reiniciando PM2..."
pm2 restart financaskvm

echo ""
echo "6. Aguardando inicialização..."
sleep 5

echo ""
echo "7. Verificando status..."
pm2 status

echo ""
echo "✅ Deploy concluído com sucesso!"
echo ""
echo "Acesse: http://72.60.195.200/"
