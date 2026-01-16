#!/bin/bash

# Script para criar branch de teste e validar preview deployment

echo "🧪 ========================================"
echo "   CRIAR BRANCH DE TESTE"
echo "========================================"
echo ""

# Cores
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Verificar se está na branch main
CURRENT_BRANCH=$(git branch --show-current)
if [ "$CURRENT_BRANCH" != "main" ]; then
    echo -e "${YELLOW}⚠️  Você está na branch: $CURRENT_BRANCH${NC}"
    echo "   Mudando para main..."
    git checkout main
fi

echo -e "${BLUE}📋 Criando branch de teste...${NC}"
git checkout -b test/ci-cd-preview

echo ""
echo -e "${BLUE}📝 Fazendo commit vazio...${NC}"
git commit --allow-empty -m "test: validar preview deployment com dados de teste

Este commit testa:
- Criação automática de preview deployment
- Execução do seed com dados de teste
- Isolamento do banco de dados
- Proteções de segurança

Credenciais de teste:
- Email: teste@financaszen.com.br
- Senha: teste123"

echo ""
echo -e "${BLUE}🚀 Fazendo push...${NC}"
git push origin test/ci-cd-preview

echo ""
echo -e "${GREEN}✅ Branch de teste criada e pushed!${NC}"
echo ""
echo "========================================"
echo "   PRÓXIMOS PASSOS"
echo "========================================"
echo ""
echo "1. Aguarde 1-2 minutos para o build"
echo ""
echo "2. Acesse Vercel Dashboard:"
echo "   https://vercel.com/dashboard"
echo ""
echo "3. Vá em Deployments e procure por:"
echo "   test/ci-cd-preview"
echo ""
echo "4. Clique no deployment e veja os logs"
echo ""
echo "5. Procure por:"
echo "   ✅ Rodando seed para ambiente de Preview..."
echo "   ✅ Seed concluído com sucesso!"
echo ""
echo "6. Acesse a URL do preview e faça login:"
echo "   Email: teste@financaszen.com.br"
echo "   Senha: teste123"
echo ""
echo "7. Verifique se os dados de teste aparecem"
echo ""
echo "8. Quando terminar, execute:"
echo "   ./scripts/limpar-branch-teste.sh"
echo ""
echo "========================================"
