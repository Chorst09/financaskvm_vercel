#!/bin/bash

# Script para testar o setup de CI/CD localmente
# Simula o ambiente de preview da Vercel

echo "🧪 ========================================"
echo "   TESTE DE SETUP CI/CD"
echo "========================================"
echo ""

# Cores para output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Função para verificar se um comando existe
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Função para verificar arquivo
check_file() {
    if [ -f "$1" ]; then
        echo -e "${GREEN}✅${NC} $1 existe"
        return 0
    else
        echo -e "${RED}❌${NC} $1 não encontrado"
        return 1
    fi
}

# Função para verificar variável de ambiente
check_env() {
    if [ -n "${!1}" ]; then
        echo -e "${GREEN}✅${NC} $1 está definida"
        return 0
    else
        echo -e "${YELLOW}⚠️${NC}  $1 não está definida"
        return 1
    fi
}

echo "📋 Verificando dependências..."
echo ""

# Verificar Node.js
if command_exists node; then
    NODE_VERSION=$(node --version)
    echo -e "${GREEN}✅${NC} Node.js instalado: $NODE_VERSION"
else
    echo -e "${RED}❌${NC} Node.js não encontrado"
    exit 1
fi

# Verificar npm
if command_exists npm; then
    NPM_VERSION=$(npm --version)
    echo -e "${GREEN}✅${NC} npm instalado: $NPM_VERSION"
else
    echo -e "${RED}❌${NC} npm não encontrado"
    exit 1
fi

# Verificar Prisma
if command_exists npx; then
    echo -e "${GREEN}✅${NC} npx disponível"
else
    echo -e "${RED}❌${NC} npx não encontrado"
    exit 1
fi

echo ""
echo "📁 Verificando arquivos necessários..."
echo ""

ERRORS=0

# Verificar arquivos
check_file "package.json" || ((ERRORS++))
check_file "prisma/schema.prisma" || ((ERRORS++))
check_file "prisma/seed-preview.ts" || ((ERRORS++))
check_file "scripts/seed-preview.js" || ((ERRORS++))
check_file "vercel.json" || ((ERRORS++))
check_file "docs/CI-CD-PREVIEW-SETUP.md" || ((ERRORS++))
check_file "docs/CI-CD-QUICK-START.md" || ((ERRORS++))

echo ""
echo "🔧 Verificando configuração do package.json..."
echo ""

# Verificar scripts no package.json
if grep -q "vercel-build" package.json; then
    echo -e "${GREEN}✅${NC} Script vercel-build encontrado"
else
    echo -e "${RED}❌${NC} Script vercel-build não encontrado"
    ((ERRORS++))
fi

if grep -q "db:seed:preview" package.json; then
    echo -e "${GREEN}✅${NC} Script db:seed:preview encontrado"
else
    echo -e "${RED}❌${NC} Script db:seed:preview não encontrado"
    ((ERRORS++))
fi

if grep -q "db:migrate:deploy" package.json; then
    echo -e "${GREEN}✅${NC} Script db:migrate:deploy encontrado"
else
    echo -e "${RED}❌${NC} Script db:migrate:deploy não encontrado"
    ((ERRORS++))
fi

echo ""
echo "🌍 Verificando variáveis de ambiente..."
echo ""

check_env "DATABASE_URL"
check_env "NEXTAUTH_URL"
check_env "NEXTAUTH_SECRET"

echo ""
echo "🧪 Testando seed condicional..."
echo ""

# Simular ambiente de preview
export VERCEL_ENV=preview
export ENABLE_SEED=true

echo "Simulando ambiente de preview:"
echo "  VERCEL_ENV=preview"
echo "  ENABLE_SEED=true"
echo ""

# Testar script de seed
if node scripts/seed-preview.js; then
    echo -e "${GREEN}✅${NC} Script de seed executado com sucesso"
else
    echo -e "${RED}❌${NC} Erro ao executar script de seed"
    ((ERRORS++))
fi

echo ""
echo "🛡️  Testando proteção de produção..."
echo ""

# Simular ambiente de produção
export VERCEL_ENV=production
export ENABLE_SEED=true

echo "Simulando ambiente de produção:"
echo "  VERCEL_ENV=production"
echo "  ENABLE_SEED=true"
echo ""

# Testar proteção
if node scripts/seed-preview.js | grep -q "SEED BLOQUEADO"; then
    echo -e "${GREEN}✅${NC} Proteção de produção funcionando"
else
    echo -e "${RED}❌${NC} PERIGO: Seed pode rodar em produção!"
    ((ERRORS++))
fi

echo ""
echo "========================================"
if [ $ERRORS -eq 0 ]; then
    echo -e "${GREEN}✅ TODOS OS TESTES PASSARAM!${NC}"
    echo "========================================"
    echo ""
    echo "🎉 Setup de CI/CD está correto!"
    echo ""
    echo "📝 Próximos passos:"
    echo "   1. Configure as variáveis de ambiente na Vercel"
    echo "   2. Crie a branch de preview no Neon"
    echo "   3. Faça um push para testar"
    echo ""
    echo "📚 Documentação:"
    echo "   - Guia completo: docs/CI-CD-PREVIEW-SETUP.md"
    echo "   - Guia rápido: docs/CI-CD-QUICK-START.md"
    echo ""
    exit 0
else
    echo -e "${RED}❌ $ERRORS ERRO(S) ENCONTRADO(S)${NC}"
    echo "========================================"
    echo ""
    echo "Por favor, corrija os erros acima antes de continuar."
    echo ""
    exit 1
fi
