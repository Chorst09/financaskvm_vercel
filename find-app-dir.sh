#!/bin/bash

echo "=== PROCURANDO DIRETÓRIO DA APLICAÇÃO ==="
echo ""

echo "1. Verificando PM2..."
pm2 status

echo ""
echo "2. Procurando por package.json..."
find / -name "package.json" -type f 2>/dev/null | grep -E "financas|app" | head -10

echo ""
echo "3. Verificando diretórios comuns..."
ls -la /root/ 2>/dev/null | grep -E "financas|app|www"
ls -la /var/www/ 2>/dev/null
ls -la /home/ 2>/dev/null

echo ""
echo "4. Verificando processos Node..."
ps aux | grep -E "node|next" | grep -v grep

echo ""
echo "5. Verificando diretório de trabalho do PM2..."
pm2 info financaskvm 2>/dev/null || echo "PM2 não encontrado"
