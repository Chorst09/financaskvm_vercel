#!/bin/bash

echo "=== VERIFICANDO ACESSO À APLICAÇÃO ==="

ssh -i ~/.ssh/id_rsa root@72.60.195.200 << 'EOFSCRIPT'

echo "1. Testando acesso local na porta 3000..."
curl -s http://localhost:3000/ | head -5

echo ""
echo "2. Testando acesso via IP na porta 3000..."
curl -s http://72.60.195.200:3000/ | head -5

echo ""
echo "3. Testando acesso na porta 8000..."
curl -s http://72.60.195.200:8000/ | head -5

echo ""
echo "4. Testando acesso na porta 80..."
curl -s http://72.60.195.200/ | head -5

echo ""
echo "5. Verificando se há erro de conexão..."
curl -v http://72.60.195.200:8000/ 2>&1 | head -20

EOFSCRIPT
