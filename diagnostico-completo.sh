#!/bin/bash

echo "=========================================="
echo "DIAGNÓSTICO COMPLETO - FinancasKVM"
echo "=========================================="
echo ""

# 1. Verificar aplicação Next.js
echo "1️⃣  VERIFICANDO APLICAÇÃO NEXT.JS"
echo "-----------------------------------"
pm2 list
echo ""
echo "Status detalhado:"
pm2 show financaskvm 2>/dev/null || echo "❌ Aplicação não encontrada no PM2"
echo ""

# 2. Testar porta 3000 diretamente
echo "2️⃣  TESTANDO PORTA 3000 (Next.js)"
echo "-----------------------------------"
echo "Teste 1: Health check"
curl -s http://localhost:3000/api/health || echo "❌ Health check falhou"
echo ""
echo "Teste 2: Página principal"
curl -s -I http://localhost:3000 | head -10
echo ""

# 3. Verificar Nginx
echo "3️⃣  VERIFICANDO NGINX"
echo "-----------------------------------"
systemctl status nginx --no-pager | head -10
echo ""
echo "Configurações ativas:"
ls -la /etc/nginx/conf.d/*.conf
echo ""

# 4. Testar porta 80
echo "4️⃣  TESTANDO PORTA 80 (Nginx)"
echo "-----------------------------------"
curl -s -I http://localhost:80 | head -15
echo ""

# 5. Testar porta 443
echo "5️⃣  TESTANDO PORTA 443 (HTTPS)"
echo "-----------------------------------"
curl -k -s -I https://localhost:443 2>/dev/null | head -15 || echo "❌ HTTPS não está respondendo"
echo ""

# 6. Ver configuração do proxy
echo "6️⃣  CONFIGURAÇÃO DO PROXY"
echo "-----------------------------------"
cat /etc/nginx/conf.d/financaskvm-proxy.conf
echo ""

# 7. Ver configuração padrão
echo "7️⃣  CONFIGURAÇÃO PADRÃO DO SERVIDOR"
echo "-----------------------------------"
cat /etc/nginx/conf.d/72.60.195.200.conf 2>/dev/null || echo "Arquivo não existe"
echo ""

# 8. Verificar portas em uso
echo "8️⃣  PORTAS EM USO"
echo "-----------------------------------"
netstat -tlnp | grep -E ':(80|443|3000|8083)'
echo ""

# 9. Ver logs do Nginx
echo "9️⃣  ÚLTIMOS LOGS DO NGINX"
echo "-----------------------------------"
echo "Access log:"
tail -5 /var/log/nginx/financaskvm-access.log 2>/dev/null || echo "Sem logs de acesso"
echo ""
echo "Error log:"
tail -5 /var/log/nginx/financaskvm-error.log 2>/dev/null || echo "Sem logs de erro"
echo ""

# 10. Ver logs da aplicação
echo "🔟 ÚLTIMOS LOGS DA APLICAÇÃO"
echo "-----------------------------------"
pm2 logs financaskvm --lines 20 --nostream 2>/dev/null || echo "Sem logs disponíveis"
echo ""

# 11. Testar DNS/Conectividade
echo "1️⃣1️⃣  TESTE DE CONECTIVIDADE EXTERNA"
echo "-----------------------------------"
echo "Testando acesso externo (do próprio servidor):"
curl -s -I http://72.60.195.200 2>/dev/null | head -10 || echo "❌ Não consegue acessar externamente"
echo ""

# 12. Verificar firewall
echo "1️⃣2️⃣  VERIFICANDO FIREWALL"
echo "-----------------------------------"
if command -v ufw &> /dev/null; then
    ufw status
elif command -v iptables &> /dev/null; then
    iptables -L -n | grep -E '(80|443|3000)'
else
    echo "Nenhum firewall detectado"
fi
echo ""

echo "=========================================="
echo "DIAGNÓSTICO CONCLUÍDO"
echo "=========================================="
