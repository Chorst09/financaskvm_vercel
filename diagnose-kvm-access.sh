#!/bin/bash

echo "=== DIAGNÓSTICO DE ACESSO KVM ==="
echo ""

# Conectar ao servidor KVM e verificar status
echo "1. Verificando status da aplicação no KVM..."
ssh -i ~/.ssh/id_rsa root@72.60.195.200 << 'EOF'
echo "Verificando PM2..."
pm2 status

echo ""
echo "Verificando portas em uso..."
netstat -tlnp | grep -E ':(3000|8000|8080|3003)'

echo ""
echo "Verificando processo Node..."
ps aux | grep -E 'node|next' | grep -v grep

echo ""
echo "Verificando logs PM2..."
pm2 logs financaskvm --lines 20

EOF

echo ""
echo "2. Testando conectividade..."
curl -v http://72.60.195.200:8000/ 2>&1 | head -20
curl -v http://72.60.195.200:3000/ 2>&1 | head -20

echo ""
echo "3. Testando via domínio..."
curl -v http://financaskvm.72.60.195.200.sslip.io/ 2>&1 | head -20
