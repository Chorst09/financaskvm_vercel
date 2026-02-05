#!/bin/bash

echo "🔐 Fazendo Chorst Admin..."

ssh root@72.60.195.200 << 'EOF'
cd /var/www/financaskvm
npx ts-node scripts/check-chorst-admin.ts
EOF

echo "✅ Concluído!"
