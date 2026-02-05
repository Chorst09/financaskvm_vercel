#!/bin/bash

echo "=== CORRIGINDO NGINX FINAL ==="
echo ""

ssh -i ~/.ssh/id_ed25519_kvm -o StrictHostKeyChecking=accept-new root@72.60.195.200 << 'EOFSCRIPT'

echo "1. Removendo configuração padrão..."
rm -f /etc/nginx/sites-enabled/default
rm -f /etc/nginx/sites-available/default

echo ""
echo "2. Testando configuração..."
nginx -t

echo ""
echo "3. Iniciando Nginx..."
systemctl start nginx

echo ""
echo "4. Verificando status..."
systemctl status nginx | head -10

echo ""
echo "5. Testando acesso na porta 80..."
curl -s http://localhost/ | head -5

echo ""
echo "✅ Nginx corrigido!"

EOFSCRIPT
