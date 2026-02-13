#!/bin/bash

# Diagnóstico Completo do Subdomínio
# Data: 2026-02-13

echo "🔍 DIAGNÓSTICO COMPLETO - financas.chorstconsult.com.br"
echo "========================================================"
echo ""

# 1. Verificar DNS
echo "1️⃣ VERIFICAÇÃO DNS"
echo "-------------------"
dig +short financas.chorstconsult.com.br
echo ""

# 2. Verificar se aplicação está rodando
echo "2️⃣ APLICAÇÃO (PM2)"
echo "-------------------"
pm2 list
echo ""
curl -I http://localhost:3000 2>&1 | head -5
echo ""

# 3. Verificar Nginx
echo "3️⃣ NGINX"
echo "--------"
systemctl status nginx --no-pager | head -5
echo ""
nginx -t
echo ""

# 4. Verificar configurações do Nginx
echo "4️⃣ CONFIGURAÇÕES NGINX"
echo "----------------------"
echo "Sites habilitados:"
ls -la /etc/nginx/sites-enabled/
echo ""

echo "Configuração financas.chorstconsult.com.br:"
cat /etc/nginx/sites-available/financas.chorstconsult.com.br
echo ""

# 5. Verificar Firewall
echo "5️⃣ FIREWALL (UFW)"
echo "-----------------"
ufw status
echo ""

# 6. Verificar portas abertas
echo "6️⃣ PORTAS ABERTAS"
echo "-----------------"
netstat -tlnp | grep -E ':(80|443|3000)'
echo ""

# 7. Verificar logs do Nginx
echo "7️⃣ LOGS DO NGINX (últimas 10 linhas)"
echo "-------------------------------------"
echo "Access log:"
tail -10 /var/log/nginx/financas.access.log 2>/dev/null || echo "Arquivo não existe"
echo ""
echo "Error log:"
tail -10 /var/log/nginx/financas.error.log 2>/dev/null || echo "Arquivo não existe"
echo ""

# 8. Testar acesso direto
echo "8️⃣ TESTE DE ACESSO"
echo "------------------"
echo "Teste localhost:3000:"
curl -s http://localhost:3000 | head -20
echo ""

echo "Teste via Nginx (usando Host header):"
curl -H "Host: financas.chorstconsult.com.br" http://localhost 2>&1 | head -20
echo ""

# 9. Verificar configurações do HestiaCP
echo "9️⃣ HESTIACP"
echo "-----------"
ls -la /home/*/conf/web/financas.chorstconsult.com.br/ 2>/dev/null || echo "Não encontrado"
echo ""

# 10. Verificar conflitos de configuração
echo "🔟 VERIFICAR CONFLITOS"
echo "---------------------"
grep -r "server_name.*financas.chorstconsult.com.br" /etc/nginx/ 2>/dev/null
echo ""

echo "========================================================"
echo "✅ DIAGNÓSTICO CONCLUÍDO"
echo "========================================================"
