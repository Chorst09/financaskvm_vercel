#!/bin/bash

echo "=== CONFIGURANDO SSH PARA GITHUB ==="
echo ""

# Gerar chave SSH no servidor
echo "1. Gerando chave SSH no servidor..."
ssh-keygen -t ed25519 -C "root@72.60.195.200" -f /root/.ssh/id_ed25519 -N "" 2>&1

echo ""
echo "2. Exibindo chave pública..."
cat /root/.ssh/id_ed25519.pub

echo ""
echo "3. Adicionando GitHub ao known_hosts..."
ssh-keyscan -H github.com >> /root/.ssh/known_hosts 2>/dev/null

echo ""
echo "4. Testando conexão com GitHub..."
ssh -i /root/.ssh/id_ed25519 git@github.com 2>&1 | head -5

echo ""
echo "✅ SSH configurado!"
echo ""
echo "PRÓXIMO PASSO:"
echo "1. Copie a chave pública acima"
echo "2. Acesse: https://github.com/settings/keys"
echo "3. Clique em 'New SSH key'"
echo "4. Cole a chave"
echo "5. Salve"
echo ""
echo "Depois tente fazer deploy novamente na Coolify"
