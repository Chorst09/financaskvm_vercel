#!/bin/bash

EMAIL="${1:-chorstconsult@gmail.com}"

ssh root@72.60.195.200 << EOF
cd /var/www/financaskvm
echo "📥 Fazendo git pull..."
git pull origin main
echo ""
echo "🔄 Atualizando sessão..."
npx tsx scripts/refresh-session.ts "$EMAIL"
EOF
