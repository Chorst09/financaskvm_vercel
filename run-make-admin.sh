#!/bin/bash

echo "🔐 Fazendo Chorst Admin..."

ssh root@72.60.195.200 << 'EOF'
cd /var/www/financaskvm
npx tsx scripts/make-chorst-admin-direct.ts
EOF

echo "✅ Concluído!"
