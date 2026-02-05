#!/bin/bash

echo "=== REMOVENDO CONFLITO DE PORTA COM DOCKER ==="

ssh -i ~/.ssh/id_rsa root@72.60.195.200 << 'EOFSCRIPT'

echo "1. Parando todos os containers Docker..."
docker stop $(docker ps -q) 2>/dev/null || true

echo ""
echo "2. Removendo containers..."
docker rm $(docker ps -a -q) 2>/dev/null || true

echo ""
echo "3. Verificando portas agora..."
netstat -tlnp | grep -E ':(80|8000|3000)'

echo ""
echo "4. Adicionando regra iptables para redirecionar 8000 -> 3000..."
iptables -t nat -F PREROUTING 2>/dev/null || true
iptables -t nat -A PREROUTING -p tcp --dport 8000 -j REDIRECT --to-port 3000
iptables -t nat -A PREROUTING -p tcp --dport 80 -j REDIRECT --to-port 3000

echo ""
echo "5. Salvando regras..."
iptables-save > /etc/iptables/rules.v4

echo ""
echo "6. Verificando regras..."
iptables -t nat -L -n

echo ""
echo "7. Testando acesso..."
echo "Testando porta 8000..."
curl -s http://localhost:8000/ | head -3

echo ""
echo "Testando porta 80..."
curl -s http://localhost/ | head -3

echo ""
echo "✅ Configuração concluída!"
echo "Acesse: http://72.60.195.200:8000/"
echo "Ou: http://72.60.195.200/"

EOFSCRIPT
