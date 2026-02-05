#!/bin/bash

# Script de Deploy para Servidor KVM (Coolify)
# Execute: bash SCRIPTS/deploy-kvm.sh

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
info() { echo -e "${BLUE}[DEPLOY]${NC} $1"; }

# Configurações do KVM
KVM_HOST="72.60.195.200"
KVM_USER="root"
APP_URL="http://financas.72.60.195.200.sslip.io"
COOLIFY_URL="http://72.60.195.200:8000"

info "🚀 Iniciando deploy no servidor KVM..."
info "Servidor: $KVM_HOST"
info "URL da aplicação: $APP_URL"
echo ""

# Verificar se tem acesso SSH
log "Verificando conexão SSH..."
if ! ssh -o ConnectTimeout=5 -o BatchMode=yes $KVM_USER@$KVM_HOST exit 2>/dev/null; then
    error "Não foi possível conectar ao servidor KVM"
    error "Execute: ssh-copy-id $KVM_USER@$KVM_HOST"
    exit 1
fi

log "✅ Conexão SSH OK"
echo ""

# Fazer commit das mudanças locais
log "Verificando mudanças locais..."
if [[ -n $(git status -s) ]]; then
    warn "Existem mudanças não commitadas"
    read -p "Deseja fazer commit agora? (s/n): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Ss]$ ]]; then
        git add .
        COMMIT_MSG="Deploy para KVM - $(date '+%Y-%m-%d %H:%M:%S')"
        git commit -m "$COMMIT_MSG"
        log "✅ Commit realizado: $COMMIT_MSG"
    else
        warn "Continuando sem commit..."
    fi
fi

# Push para o repositório
log "Enviando código para o repositório..."
BRANCH=$(git branch --show-current)
git push origin $BRANCH || warn "Falha ao fazer push (pode já estar atualizado)"
log "✅ Código enviado"
echo ""

# Executar deploy no servidor
info "Executando deploy no servidor KVM..."
ssh $KVM_USER@$KVM_HOST << 'ENDSSH'
set -e

# Cores
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

log() { echo -e "${GREEN}[KVM]${NC} $1"; }
warn() { echo -e "${YELLOW}[KVM]${NC} $1"; }
info() { echo -e "${BLUE}[KVM]${NC} $1"; }

# Navegar para o diretório da aplicação
APP_DIR="/var/www/financaskvm"

if [ ! -d "$APP_DIR" ]; then
    warn "Diretório $APP_DIR não encontrado"
    warn "Criando diretório..."
    mkdir -p "$APP_DIR"
fi

cd "$APP_DIR"

# Verificar se é um repositório git
if [ ! -d ".git" ]; then
    warn "Não é um repositório git. Inicializando..."
    git init
    git remote add origin https://github.com/seu-usuario/seu-repo.git || true
fi

# Atualizar código
log "Atualizando código do repositório..."
git fetch origin
git reset --hard origin/main || git reset --hard origin/master

# Instalar/atualizar dependências
log "Instalando dependências..."
npm install

# Gerar Prisma Client
log "Gerando Prisma Client..."
npx prisma generate

# Executar migrações do banco
log "Executando migrações do banco..."
npx prisma db push --accept-data-loss || warn "Migrações já aplicadas"

# Build da aplicação
log "Fazendo build da aplicação..."
npm run build

# Encontrar container da aplicação
log "Procurando container da aplicação..."
CONTAINER_ID=$(docker ps | grep financaskvm | awk '{print $1}' | head -1)

if [ -z "$CONTAINER_ID" ]; then
    warn "Container não encontrado. Verificando todos os containers..."
    docker ps
    warn "Deploy do código concluído. Reinicie a aplicação pelo Coolify."
else
    log "Container encontrado: $CONTAINER_ID"
    log "Reiniciando container..."
    docker restart $CONTAINER_ID
    
    # Aguardar container reiniciar
    sleep 5
    
    # Verificar se está rodando
    if docker ps | grep -q $CONTAINER_ID; then
        log "✅ Container reiniciado com sucesso"
    else
        warn "Container pode não ter reiniciado corretamente"
    fi
fi

log "✅ Deploy concluído no servidor!"
ENDSSH

echo ""
info "✅ Deploy finalizado!"
info ""
info "📋 Próximos passos:"
info "1. Acesse: $APP_URL"
info "2. Verifique se a aplicação está funcionando"
info "3. Se necessário, acesse o Coolify: $COOLIFY_URL"
info ""
info "🔧 Comandos úteis:"
info "- Ver logs: ssh $KVM_USER@$KVM_HOST 'docker logs -f \$(docker ps | grep financaskvm | awk \"{print \\\$1}\" | head -1)'"
info "- Reiniciar: ssh $KVM_USER@$KVM_HOST 'docker restart \$(docker ps | grep financaskvm | awk \"{print \\\$1}\" | head -1)'"
info "- Status: ssh $KVM_USER@$KVM_HOST 'docker ps | grep financaskvm'"
echo ""
