#!/bin/bash

# Script para forçar deploy via Coolify
# Execute: bash force-coolify-deploy.sh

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
APP_URL="http://xookowgkgwwgws4ocwg0gc0k.72.60.195.200.sslip.io"

info "🚀 Forçando deploy via Coolify..."
echo ""

# Conectar ao servidor e forçar deploy
ssh $KVM_USER@$KVM_HOST << 'EOF'
set -e

# Cores
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m'

log() { echo -e "${GREEN}[KVM]${NC} $1"; }
warn() { echo -e "${YELLOW}[KVM]${NC} $1"; }
info() { echo -e "${BLUE}[KVM]${NC} $1"; }
error() { echo -e "${RED}[KVM]${NC} $1"; }

log "📁 Navegando para o diretório do projeto..."
cd /var/www/financaskvm

log "📥 Fazendo pull do repositório..."
git stash || echo "Nada para fazer stash"
git pull origin main

log "📦 Instalando dependências..."
npm install

log "🔧 Gerando Prisma Client..."
npx prisma generate

log "🏗️ Fazendo build da aplicação..."
npm run build

log "🔄 Reiniciando aplicação via PM2..."
pm2 restart financaskvm

log "📊 Status da aplicação:"
pm2 status financaskvm

log "✅ Deploy forçado concluído!"
EOF

echo ""
info "🎉 Deploy via Coolify finalizado!"
info "🌐 Aplicação: $APP_URL"

# Testar aplicação
log "Testando aplicação..."
sleep 3

HTTP_STATUS=$(curl -s -o /dev/null -w "%{http_code}" $APP_URL || echo "000")

if [ "$HTTP_STATUS" = "200" ] || [ "$HTTP_STATUS" = "302" ]; then
    log "✅ Aplicação está respondendo (HTTP $HTTP_STATUS)"
else
    warn "⚠️  Aplicação retornou HTTP $HTTP_STATUS"
fi

echo ""
info "✅ Processo concluído!"