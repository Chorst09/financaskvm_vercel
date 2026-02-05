#!/bin/bash

echo "📋 Mostrando últimos 50 linhas dos logs..."
echo ""

ssh root@72.60.195.200 << 'EOF'
pm2 logs financaskvm --lines 50 --nostream
EOF
