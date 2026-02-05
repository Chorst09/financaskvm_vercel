#!/bin/bash

ssh root@72.60.195.200 << 'EOF'
cd /var/www/financaskvm
echo "📥 Fazendo git pull..."
git pull origin main
echo ""
echo "📋 Listando usuários..."
npx tsx scripts/list-users-admin.ts
EOF
