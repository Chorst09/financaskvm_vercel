#!/bin/bash

echo "=== RECUPERAÇÃO DO SERVIDOR ==="

# Tentar conexão com timeout curto
echo "Tentando conectar ao servidor..."

ssh -o ConnectTimeout=3 -o StrictHostKeyChecking=no -i ~/.ssh/id_rsa root@72.60.195.200 << 'EOFSCRIPT' &
SSH_PID=$!

# Aguardar 5 segundos
sleep 5

# Se ainda estiver rodando, matar
if kill -0 $SSH_PID 2>/dev/null; then
    echo "SSH travado, matando processo..."
    kill -9 $SSH_PID 2>/dev/null
fi

wait $SSH_PID 2>/dev/null

echo ""
echo "=== SCRIPT DE RECUPERAÇÃO ==="
echo "Como o servidor não está respondendo, execute os seguintes passos:"
echo ""
echo "1. Acesse o painel Hostinger: https://www.hostinger.com.br"
echo "2. Vá para: Servidores > srv1332404.hstgr.cloud"
echo "3. Clique em 'Gerenciar' > 'Reiniciar Servidor'"
echo "4. Aguarde 2-3 minutos"
echo ""
echo "OU execute este comando quando o servidor voltar:"
echo ""
echo "ssh -i ~/.ssh/id_rsa root@72.60.195.200 << 'EOF'"
echo "pm2 restart financaskvm"
echo "pm2 status"
echo "EOF"
echo ""
echo "Depois teste o acesso:"
echo "curl http://72.60.195.200:8000/"

EOFSCRIPT

wait $SSH_PID 2>/dev/null
