#!/bin/bash

# Script para limpar branch de teste após validação

echo "🧹 ========================================"
echo "   LIMPAR BRANCH DE TESTE"
echo "========================================"
echo ""

# Cores
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Verificar se está na branch de teste
CURRENT_BRANCH=$(git branch --show-current)
if [ "$CURRENT_BRANCH" == "test/ci-cd-preview" ]; then
    echo -e "${YELLOW}⚠️  Você está na branch de teste${NC}"
    echo "   Mudando para main..."
    git checkout main
fi

echo -e "${GREEN}📋 Deletando branch local...${NC}"
git branch -D test/ci-cd-preview 2>/dev/null || echo "Branch local já foi deletada"

echo ""
echo -e "${GREEN}📋 Deletando branch remota...${NC}"
git push origin --delete test/ci-cd-preview 2>/dev/null || echo "Branch remota já foi deletada"

echo ""
echo -e "${GREEN}✅ Branch de teste limpa!${NC}"
echo ""
echo "========================================"
echo "   VALIDAÇÃO COMPLETA"
echo "========================================"
echo ""
echo "Se você viu nos logs do preview:"
echo "  ✅ Seed rodou com sucesso"
echo "  ✅ Dados de teste foram criados"
echo "  ✅ Login funcionou"
echo ""
echo "E nos logs de produção:"
echo "  ✅ Seed foi bloqueado"
echo "  ✅ Dados de produção intactos"
echo ""
echo "Então o sistema está 100% funcional! 🎉"
echo ""
echo "========================================"
echo "   PRÓXIMOS PASSOS"
echo "========================================"
echo ""
echo "1. Treinar a equipe"
echo "   Compartilhe: README/COMECE-AQUI.md"
echo ""
echo "2. Usar no dia a dia"
echo "   git checkout -b feature/xyz"
echo "   git push origin feature/xyz"
echo ""
echo "3. Monitorar métricas"
echo "   - Bugs em produção"
echo "   - Tempo de deploy"
echo "   - Confiança da equipe"
echo ""
echo "========================================"
