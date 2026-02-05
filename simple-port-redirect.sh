#!/bin/bash

echo "=== REDIRECIONANDO PORTA 8000 PARA 3000 ==="

ssh -i ~/.ssh/id_rsa root@72.60.195.200 << 'EOFSCRIPT'

echo "1. Verificando o que está usando porta 80..."
lsof -i :80 2>/dev/null || netstat -tlnp | grep :80

echo ""
echo "2. Adicionando regra iptables para redirecionar 8000 -> 3000..."
iptables -t nat -A PREROUTING -p tcp --dport 8000 -j REDIRECT --to-port 3000
iptables -t nat -A PREROUTING -p tcp --dport 80 -j REDIRECT --to-port 3000

echo ""
echo "3. Salvando regras iptables..."
apt-get install -y iptables-persistent
iptables-save > /etc/iptables/rules.v4

echo ""
echo "4. Verificando regras..."
iptables -t nat -L -n

echo ""
echo "5. Testando acesso..."
echo "Tente acessar:"
echo "  - http://72.60.195.200:8000/"
echo "  - http://72.60.195.200/"
echo "  - http://72.60.195.200:3000/"

EOFSCRIPT

echo ""
echo "✅ Redirecionamento configurado!"
