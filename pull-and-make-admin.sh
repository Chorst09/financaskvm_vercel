#!/bin/bash

echo "🔄 Fazendo pull e atualizando Chorst para Admin..."

ssh root@72.60.195.200 << 'EOF'
cd /var/www/financaskvm
echo "📥 Fazendo git pull..."
git pull origin main
echo ""
echo "🔐 Executando script para fazer admin..."
npx tsx scripts/make-chorst-admin-direct.ts
EOF

echo "✅ Concluído!"
