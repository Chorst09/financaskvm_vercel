#!/bin/bash

# ============================================
# ADICIONAR CHAVE SSH DO COOLIFY NO SERVIDOR KVM
# ============================================

set -e

echo ""
echo "═══════════════════════════════════════════════════════"
echo "🔑 ADICIONAR CHAVE SSH DO COOLIFY"
echo "═══════════════════════════════════════════════════════"
echo ""

SERVER="root@72.60.195.200"

echo "📋 Gerando chave pública a partir da chave privada..."
echo ""

# Extrair a chave pública da chave privada
ssh-keygen -y -f SSH_KEY_PARA_COPIAR.txt > coolify-public-key.pub 2>/dev/null || {
    echo "❌ Erro ao gerar chave pública"
    echo ""
    echo "Vamos tentar extrair manualmente..."
    
    # Criar arquivo temporário com apenas a chave privada
    sed -n '/-----BEGIN OPENSSH PRIVATE KEY-----/,/-----END OPENSSH PRIVATE KEY-----/p' SSH_KEY_PARA_COPIAR.txt > /tmp/coolify-private-key
    chmod 600 /tmp/coolify-private-key
    
    # Tentar novamente
    ssh-keygen -y -f /tmp/coolify-private-key > coolify-public-key.pub
    rm /tmp/coolify-private-key
}

echo "✅ Chave pública gerada: coolify-public-key.pub"
echo ""

echo "📋 Conteúdo da chave pública:"
cat coolify-public-key.pub
echo ""
echo ""

echo "📋 Conectando ao servidor KVM..."
echo "   Server: $SERVER"
echo ""

# Adicionar a chave pública no servidor
ssh "$SERVER" << 'REMOTE_SCRIPT'
#!/bin/bash

set -e

echo "📋 Criando diretório .ssh se não existir..."
mkdir -p ~/.ssh
chmod 700 ~/.ssh

echo "📋 Fazendo backup do authorized_keys atual..."
if [ -f ~/.ssh/authorized_keys ]; then
    cp ~/.ssh/authorized_keys ~/.ssh/authorized_keys.backup-$(date +%Y%m%d-%H%M%S)
    echo "✅ Backup criado"
else
    echo "ℹ️  Arquivo authorized_keys não existe ainda"
fi

echo ""
echo "📋 Adicionando nova chave pública..."

REMOTE_SCRIPT

# Enviar a chave pública para o servidor
cat coolify-public-key.pub | ssh "$SERVER" 'cat >> ~/.ssh/authorized_keys'

ssh "$SERVER" << 'REMOTE_SCRIPT2'
#!/bin/bash

echo "✅ Chave adicionada"
echo ""

echo "📋 Configurando permissões..."
chmod 600 ~/.ssh/authorized_keys
chmod 700 ~/.ssh

echo "✅ Permissões configuradas"
echo ""

echo "📋 Verificando authorized_keys..."
echo "Total de chaves autorizadas: $(grep -c "^ssh-" ~/.ssh/authorized_keys 2>/dev/null || echo 0)"
echo ""

echo "📋 Últimas 3 linhas do authorized_keys:"
tail -3 ~/.ssh/authorized_keys
echo ""

REMOTE_SCRIPT2

echo ""
echo "═══════════════════════════════════════════════════════"
echo "✅ CHAVE SSH ADICIONADA COM SUCESSO!"
echo "═══════════════════════════════════════════════════════"
echo ""
echo "📝 Próximos passos:"
echo "   1. Volte ao Coolify"
echo "   2. Clique em 'Check connection' novamente"
echo "   3. Deve funcionar agora!"
echo ""
echo "📄 Arquivo gerado: coolify-public-key.pub"
echo "   (você pode deletar depois)"
echo ""
