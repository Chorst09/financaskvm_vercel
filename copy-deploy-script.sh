#!/bin/bash

echo "=== COPIANDO SCRIPT DE DEPLOY PARA O SERVIDOR ==="
echo ""

# Tentar copiar para /root
echo "1. Copiando script para /root..."
scp -i ~/.ssh/id_rsa -o StrictHostKeyChecking=accept-new deploy-script-kvm.sh root@72.60.195.200:/root/deploy-script-kvm.sh 2>&1

if [ $? -eq 0 ]; then
    echo "✅ Script copiado com sucesso!"
    echo ""
    echo "Para executar o deploy, acesse o terminal do servidor e execute:"
    echo ""
    echo "  bash /root/deploy-script-kvm.sh"
    echo ""
else
    echo "❌ Erro ao copiar script"
    echo ""
    echo "Alternativa: Copie manualmente o conteúdo abaixo no terminal do servidor:"
    echo ""
    cat deploy-script-kvm.sh
fi
