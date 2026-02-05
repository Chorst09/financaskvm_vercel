#!/bin/bash

echo "=== DEPLOY MANUAL VIA SSH ==="
echo ""

# Conectar ao servidor e fazer deploy
ssh -i ~/.ssh/id_rsa root@72.60.195.200 << 'EOFSCRIPT'

echo "1. Entrando no diretório da aplicação..."
cd /var/www/financaskvm

echo ""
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
