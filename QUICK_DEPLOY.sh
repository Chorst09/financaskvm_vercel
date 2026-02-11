#!/bin/bash

# 🚀 QUICK DEPLOY SCRIPT
# Data: 10 de Fevereiro de 2026
# Uso: ./QUICK_DEPLOY.sh [coolify|kvm|both]

set -e

echo "🚀 FINANCAS ZEN - QUICK DEPLOY"
echo "================================"
echo ""

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Função para imprimir com cor
print_status() {
    echo -e "${GREEN}✅${NC} $1"
}

print_error() {
    echo -e "${RED}❌${NC} $1"
}

print_info() {
    echo -e "${BLUE}ℹ️${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}⚠️${NC} $1"
}

# Verificar argumentos
DEPLOY_TARGET=${1:-both}

if [[ ! "$DEPLOY_TARGET" =~ ^(coolify|kvm|both)$ ]]; then
    print_error "Argumento inválido: $DEPLOY_TARGET"
    echo "Uso: ./QUICK_DEPLOY.sh [coolify|kvm|both]"
    exit 1
fi

# Verificar se estamos no repositório correto
if [ ! -f "package.json" ]; then
    print_error "Não está no diretório raiz do projeto"
    exit 1
fi

print_info "Alvo de deploy: $DEPLOY_TARGET"
echo ""

# ============================================
# VERIFICAÇÕES PRÉ-DEPLOY
# ============================================
echo "📋 VERIFICAÇÕES PRÉ-DEPLOY"
echo "================================"

# Verificar git status
if [ -n "$(git status --porcelain)" ]; then
    print_warning "Há mudanças não commitadas"
    git status --short
    read -p "Deseja continuar? (s/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Ss]$ ]]; then
        print_error "Deploy cancelado"
        exit 1
    fi
fi

print_status "Git status OK"

# Verificar branch
CURRENT_BRANCH=$(git rev-parse --abbrev-ref HEAD)
if [ "$CURRENT_BRANCH" != "main" ]; then
    print_warning "Você está na branch: $CURRENT_BRANCH"
    read -p "Deseja continuar? (s/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Ss]$ ]]; then
        print_error "Deploy cancelado"
        exit 1
    fi
fi

print_status "Branch: $CURRENT_BRANCH"

# Verificar Node.js
if ! command -v node &> /dev/null; then
    print_error "Node.js não está instalado"
    exit 1
fi

NODE_VERSION=$(node -v)
print_status "Node.js: $NODE_VERSION"

# Verificar npm
if ! command -v npm &> /dev/null; then
    print_error "npm não está instalado"
    exit 1
fi

NPM_VERSION=$(npm -v)
print_status "npm: $NPM_VERSION"

echo ""

# ============================================
# BUILD
# ============================================
echo "🔨 BUILD"
echo "================================"

print_info "Instalando dependências..."
npm install --legacy-peer-deps

print_info "Fazendo build..."
npm run build

if [ $? -eq 0 ]; then
    print_status "Build concluído com sucesso"
else
    print_error "Build falhou"
    exit 1
fi

echo ""

# ============================================
# DEPLOY NO COOLIFY
# ============================================
if [[ "$DEPLOY_TARGET" == "coolify" || "$DEPLOY_TARGET" == "both" ]]; then
    echo "🚀 DEPLOY NO COOLIFY"
    echo "================================"
    
    print_info "Fazendo push para GitHub..."
    git push origin main
    
    if [ $? -eq 0 ]; then
        print_status "Push concluído"
    else
        print_error "Push falhou"
        exit 1
    fi
    
    print_info "Aguarde o Coolify detectar as mudanças..."
    print_info "Acesse: https://coolify.seu-dominio.com"
    print_info "Clique em 'Deploy' para iniciar o deploy"
    
    echo ""
fi

# ============================================
# DEPLOY NO SERVIDOR KVM
# ============================================
if [[ "$DEPLOY_TARGET" == "kvm" || "$DEPLOY_TARGET" == "both" ]]; then
    echo "🖥️ DEPLOY NO SERVIDOR KVM"
    echo "================================"
    
    # Verificar se SSH está configurado
    if ! command -v ssh &> /dev/null; then
        print_error "SSH não está instalado"
        exit 1
    fi
    
    # Ler configurações
    read -p "IP do servidor KVM: " KVM_IP
    read -p "Usuário SSH: " KVM_USER
    read -p "Caminho do projeto no servidor: " KVM_PATH
    
    print_info "Conectando ao servidor..."
    
    # Executar deploy no servidor
    ssh "$KVM_USER@$KVM_IP" << EOF
        cd $KVM_PATH
        
        echo "📥 Atualizando código..."
        git fetch origin
        git checkout main
        git pull origin main
        
        echo "📦 Instalando dependências..."
        npm install --legacy-peer-deps
        
        echo "🔨 Fazendo build..."
        npm run build
        
        echo "🔄 Reiniciando serviço..."
        pm2 restart financaskvm || docker-compose restart || sudo systemctl restart financaskvm
        
        echo "✅ Deploy concluído"
EOF
    
    if [ $? -eq 0 ]; then
        print_status "Deploy no KVM concluído"
    else
        print_error "Deploy no KVM falhou"
        exit 1
    fi
    
    echo ""
fi

# ============================================
# VERIFICAÇÕES PÓS-DEPLOY
# ============================================
echo "✅ VERIFICAÇÕES PÓS-DEPLOY"
echo "================================"

print_info "Aguarde 30 segundos para a aplicação iniciar..."
sleep 30

# Verificar Coolify
if [[ "$DEPLOY_TARGET" == "coolify" || "$DEPLOY_TARGET" == "both" ]]; then
    print_info "Verificando Coolify..."
    if curl -s https://seu-dominio.com/api/health > /dev/null; then
        print_status "Coolify está respondendo"
    else
        print_warning "Coolify pode estar iniciando ainda"
    fi
fi

# Verificar KVM
if [[ "$DEPLOY_TARGET" == "kvm" || "$DEPLOY_TARGET" == "both" ]]; then
    print_info "Verificando KVM..."
    if curl -s http://localhost:3000/api/health > /dev/null; then
        print_status "KVM está respondendo"
    else
        print_warning "KVM pode estar iniciando ainda"
    fi
fi

echo ""
echo "================================"
print_status "DEPLOY CONCLUÍDO COM SUCESSO!"
echo "================================"
echo ""
echo "📝 Próximos passos:"
echo "1. Acessar a aplicação"
echo "2. Fazer login"
echo "3. Testar funcionalidades novas"
echo "4. Monitorar logs por erros"
echo ""
echo "📚 Documentação:"
echo "- DEPLOY_INSTRUCTIONS.md - Instruções detalhadas"
echo "- RESUMO_FINAL_SESSAO.md - Resumo das mudanças"
echo "- DATABASE_INTEGRITY_AUDIT.md - Auditoria de banco"
echo ""

