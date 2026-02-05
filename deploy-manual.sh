#!/bin/bash

echo "🚀 Iniciando deploy manual para KVM..."

ssh root@72.60.195.200 << 'EOF'
set -e

cd /var/www/financaskvm

echo "📁 Diretório atual:"
pwd

echo "🔄 Fazendo pull do código..."
git pull origin main

echo "📦 Instalando dependências..."
npm install

echo "🔧 Gerando Prisma..."
npx prisma generate

echo "🏗️  Compilando aplicação..."
npm run build

echo "🔄 Reiniciando PM2..."
pm2 restart financaskvm

echo "⏳ Aguardando 5 segundos..."
sleep 5

echo "✅ Verificando status..."
pm2 status financaskvm

echo "🎉 Deploy concluído com sucesso!"
echo "🌐 Aplicação disponível em: http://financaskvm.72.60.195.200.sslip.io/"

EOF

echo "✅ Deploy manual finalizado!"
