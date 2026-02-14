#!/bin/bash
# Deploy das correções de cartões e tema azul
# Execute no servidor: ssh root@72.60.195.200

set -e

echo "🚀 Iniciando deploy das correções..."
echo ""

cd /root/financaskvm

echo "📥 Fazendo pull do código..."
git pull origin main

echo ""
echo "📦 Instalando dependências..."
npm install

echo ""
echo "🔨 Fazendo build..."
rm -rf .next
npm run build

echo ""
echo "🔄 Reiniciando aplicação..."
pm2 restart financaskvm

echo ""
echo "✅ Deploy concluído!"
echo ""
echo "🎨 Mudanças aplicadas:"
echo "  - Cartões de crédito agora salvam corretamente"
echo "  - Cartões com gradiente azul (não mais vermelho)"
echo ""
echo "🌐 Acesse: http://72.60.195.200/credit-cards"
echo ""
