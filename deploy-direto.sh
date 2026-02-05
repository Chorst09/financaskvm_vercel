#!/bin/bash

echo "=== DEPLOY DIRETO SEM COOLIFY ==="
echo ""

# Conectar ao servidor e fazer deploy
ssh -i ~/.ssh/id_ed25519_kvm -o StrictHostKeyChecking=accept-new root@72.60.195.200 << 'EOFSCRIPT'

echo "1. Encontrando diretório da aplicação..."
APP_DIR=$(find / -name "package.json" -path "*financas*" -type f 2>/dev/null | head -1 | xargs dirname)

if [ -z "$APP_DIR" ]; then
    echo "❌ Diretório não encontrado!"
    echo "Procurando em locais comuns..."
    
    if [ -d "/root/financaskvm" ]; then
        APP_DIR="/root/financaskvm"
    elif [ -d "/var/www/financaskvm" ]; then
        APP_DIR="/var/www/financaskvm"
    else
        echo "❌ Não foi possível encontrar o diretório"
        exit 1
    fi
fi

echo "✓ Diretório: $APP_DIR"
echo ""

cd "$APP_DIR" || exit 1

echo "2. Puxando código do GitHub..."
git pull origin main

echo ""
echo "3. Instalando dependências..."
npm install --production

echo ""
echo "4. Gerando Prisma..."
npx prisma generate

echo ""
echo "5. Construindo aplicação..."
npm run build

echo ""
echo "6. Reiniciando PM2..."
pm2 restart financaskvm

echo ""
echo "7. Aguardando inicialização..."
sleep 5

echo ""
echo "8. Verificando status..."
pm2 status

echo ""
echo "✅ Deploy concluído com sucesso!"
echo ""
echo "Acesse: http://72.60.195.200/"

EOFSCRIPT

echo ""
echo "✅ Deploy finalizado!"
