#!/bin/bash

echo "🔍 DIAGNÓSTICO DA APLICAÇÃO"
echo "================================"
echo ""

echo "1️⃣ Verificando PM2..."
pm2 list
echo ""

echo "2️⃣ Verificando porta 3000..."
netstat -tlnp | grep :3000 || echo "❌ Nada rodando na porta 3000"
echo ""

echo "3️⃣ Verificando Nginx..."
systemctl status nginx --no-pager | head -5
echo ""

echo "4️⃣ Verificando configuração Nginx..."
ls -la /etc/nginx/conf.d/ | grep financas
echo ""

echo "5️⃣ Testando conexão local..."
curl -I http://127.0.0.1:3000 2>&1 | head -5
echo ""

echo "6️⃣ Verificando logs do PM2..."
pm2 logs financaskvm --lines 20 --nostream
echo ""

echo "7️⃣ Verificando .env.production..."
grep NEXTAUTH_URL /root/financaskvm/.env.production
echo ""

echo "================================"
echo "✅ Diagnóstico concluído!"
