#!/bin/bash

cd /root/financaskvm

echo "=== CORRIGINDO PRISMA E FAZENDO BUILD ==="
echo ""

echo "1. Downgrade Prisma para 5.22.0..."
npm install --save-dev prisma@5.22.0

echo ""
echo "2. Gerando Prisma..."
npx prisma generate

echo ""
echo "3. Construindo aplicação..."
npm run build

echo ""
echo "4. Reiniciando PM2..."
pm2 restart financaskvm

echo ""
echo "5. Aguardando inicialização..."
sleep 5

echo ""
echo "6. Verificando status..."
pm2 status

echo ""
echo "7. Testando acesso..."
curl -s http://localhost:3000/ | head -5

echo ""
echo "✅ Concluído!"
echo ""
echo "Acesse: http://72.60.195.200/"
