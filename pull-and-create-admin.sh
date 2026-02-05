#!/bin/bash

ssh root@72.60.195.200 << 'EOF'
cd /var/www/financaskvm
echo "📥 Fazendo git pull..."
git pull origin main
echo ""
echo "🔐 Criando novo admin..."
npx tsx scripts/create-new-admin.ts
EOF
