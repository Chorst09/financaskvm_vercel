#!/bin/bash

echo "=== DIAGNÓSTICO - SERVIDOR INACESSÍVEL ==="

ssh -i ~/.ssh/id_rsa root@72.60.195.200 << 'EOFSCRIPT'

echo "1. Verificando se o servidor SSH está respondendo..."
echo "✓ SSH conectado com sucesso"

echo ""
echo "2. Verificando status do PM2..."
pm2 status

echo ""
echo "3. Verificando se Next.js está rodando..."
ps aux | grep -E 'node|next' | grep -v grep

echo ""
echo "4. Verificando portas abertas..."
netstat -tlnp | grep -E ':(80|3000|8000|8080)'

echo ""
echo "5. Verificando logs do PM2..."
pm2 logs financaskvm --lines 30

echo ""
echo "6. Testando acesso local..."
curl -s http://localhost:3000/ | head -5

echo ""
echo "7. Verificando se há erro de conexão..."
curl -v http://localhost:3000/ 2>&1 | head -20

EOFSCRIPT
