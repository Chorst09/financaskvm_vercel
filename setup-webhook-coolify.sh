#!/bin/bash

# Script para configurar webhook do Coolify
# Execute: bash setup-webhook-coolify.sh

set -e

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

log() { echo -e "${GREEN}[INFO]${NC} $1"; }
warn() { echo -e "${YELLOW}[WARN]${NC} $1"; }
error() { echo -e "${RED}[ERROR]${NC} $1"; }
info() { echo -e "${BLUE}[COOLIFY]${NC} $1"; }

# Configurações
KVM_HOST="72.60.195.200"
KVM_USER="root"
COOLIFY_URL="http://72.60.195.200:8000"
GITHUB_REPO="https://github.com/Chorst09/financaskvm"

info "🔧 Configurando webhook do Coolify..."
echo ""

log "1. Acesse o painel do Coolify: $COOLIFY_URL"
log "2. Faça login com suas credenciais"
log "3. Clique na aplicação 'FinancasKvm' ou similar"
log "4. Vá em 'Settings' → 'Webhooks' ou 'Deploy Hooks'"
log "5. Clique em 'Add Webhook' ou 'Create Deploy Hook'"
log "6. Copie a URL do webhook gerada"
echo ""

warn "⚠️  Exemplo de URL do webhook:"
warn "   http://72.60.195.200:8000/api/webhooks/deploy/abc123xyz"
echo ""

read -p "Cole aqui a URL do webhook do Coolify: " WEBHOOK_URL

if [ -z "$WEBHOOK_URL" ]; then
    error "URL do webhook não fornecida!"
    exit 1
fi

log "✅ URL do webhook: $WEBHOOK_URL"
echo ""

info "Agora configure o webhook no GitHub:"
log "1. Acesse: $GITHUB_REPO/settings/hooks"
log "2. Clique em 'Add webhook'"
log "3. Preencha os campos:"
log "   - Payload URL: $WEBHOOK_URL"
log "   - Content type: application/json"
log "   - Which events: Just the push event"
log "4. Clique em 'Add webhook'"
echo ""

read -p "Pressione Enter após configurar o webhook no GitHub..."

info "Testando webhook..."

# Testar webhook
log "Fazendo uma requisição de teste para o webhook..."
if curl -s -o /dev/null -w "%{http_code}" -X POST "$WEBHOOK_URL" | grep -q "200\|202"; then
    log "✅ Webhook está respondendo!"
else
    warn "⚠️  Webhook pode não estar funcionando corretamente"
fi

echo ""
info "🧪 Testando deploy automático..."

# Criar um commit de teste
COMMIT_MSG="Teste de webhook - $(date '+%Y-%m-%d %H:%M:%S')"
echo "# Teste de Deploy Automático" > webhook-test.md
echo "Teste realizado em: $(date)" >> webhook-test.md

git add webhook-test.md
git commit -m "$COMMIT_MSG"

log "Fazendo push para testar o webhook..."
git push origin main

echo ""
info "✅ Configuração concluída!"
info ""
info "📋 Verificações:"
info "1. Monitore o painel do Coolify: $COOLIFY_URL"
info "2. Verifique se o deploy foi iniciado automaticamente"
info "3. Acesse a aplicação: http://xookowgkgwwgws4ocwg0gc0k.72.60.195.200.sslip.io"
echo ""

log "🔍 Para monitorar o deploy:"
log "ssh $KVM_USER@$KVM_HOST 'docker logs -f \$(docker ps | grep financaskvm | awk \"{print \\\$1}\" | head -1)'"
echo ""

info "🎉 Setup do webhook concluído!"