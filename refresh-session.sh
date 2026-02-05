#!/bin/bash

EMAIL="${1:-chorstconsult@gmail.com}"

echo "🔄 Atualizando sessão para $EMAIL..."

ssh root@72.60.195.200 << EOF
cd /var/www/financaskvm
git pull origin main > /dev/null 2>&1
npx tsx scripts/refresh-session.ts "$EMAIL"
EOF

echo "✅ Concluído! Faça logout e login novamente."
