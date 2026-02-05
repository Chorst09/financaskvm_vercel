#!/bin/bash

EMAIL="${1:-chorstconsult@gmail.com}"

echo "🔐 Fazendo $EMAIL admin..."

ssh root@72.60.195.200 << EOF
cd /var/www/financaskvm
git pull origin main > /dev/null 2>&1
npx tsx scripts/make-user-admin.ts "$EMAIL"
EOF
