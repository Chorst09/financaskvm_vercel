#!/bin/bash

echo "🔐 Criando novo usuário admin no servidor..."

ssh root@72.60.195.200 << 'EOF'
cd /var/www/financaskvm
git pull origin main > /dev/null 2>&1
npx tsx scripts/create-new-admin.ts
EOF
