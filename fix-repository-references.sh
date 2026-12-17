#!/bin/bash

echo "🔧 Corrigindo referências ao repositório antigo..."

# Lista de arquivos para corrigir
files=(
    "README/DEPLOY_CHECKLIST.md"
    "README/GITHUB_NEON_PUSH_FINAL.md"
    "README/GITHUB_PUSH_CONFIRMATION.md"
    "README/README.md"
    "README/SINCRONIZAR_DOMINIOS_INSTRUCOES.md"
    "README/SOLUCAO_PERMISSAO_GOOGLE_DRIVE.md"
    "README/DEPLOY_CLOUDFLARE.md"
    "README/DEPLOY_COMPLETO_FINAL.md"
    "README/COMO_INICIAR.md"
    "README/LOCALIZACAO_ARQUIVOS.md"
    "docs/DEPLOY_PRODUCAO.md"
    "docs/POR_QUE_VERCEL.md"
    "docs/DEPLOY_NETLIFY.md"
    "docs/RODAR_SCRIPTS_PRODUCAO.md"
)

# Substituições a fazer
declare -A replacements=(
    ["https://github.com/Chorst09/FinancasNeon"]="https://github.com/Chorst09/financaskvm"
    ["git clone https://github.com/Chorst09/FinancasNeon.git"]="git clone https://github.com/Chorst09/financaskvm.git"
    ["cd FinancasNeon"]="cd financaskvm"
    ["FinancasNeon/"]="financaskvm/"
    ["projeto FinancasNeon"]="projeto FinancasKVM"
    ["Chorst09/FinancasNeon"]="Chorst09/financaskvm"
    ["repositório: \`FinancasNeon\`"]="repositório: \`financaskvm\`"
    ["Selecione o projeto \`FinancasNeon\`"]="Selecione o projeto \`financaskvm\`"
    ["projeto **FinancasNeon**"]="projeto **FinancasKVM**"
    ["Repositório:** FinancasNeon"]="Repositório:** financaskvm"
)

# Aplicar substituições
for file in "${files[@]}"; do
    if [ -f "$file" ]; then
        echo "📝 Corrigindo: $file"
        for old in "${!replacements[@]}"; do
            new="${replacements[$old]}"
            sed -i.bak "s|$old|$new|g" "$file" 2>/dev/null || true
        done
        # Remover arquivo de backup
        rm -f "$file.bak" 2>/dev/null || true
    else
        echo "⚠️  Arquivo não encontrado: $file"
    fi
done

echo "✅ Correções aplicadas com sucesso!"
echo "🔍 Verificando se ainda há referências..."

# Verificar se ainda há referências
remaining=$(grep -r "FinancasNeon" README/ docs/ 2>/dev/null | wc -l)
if [ "$remaining" -eq 0 ]; then
    echo "✅ Todas as referências foram corrigidas!"
else
    echo "⚠️  Ainda há $remaining referências restantes:"
    grep -r "FinancasNeon" README/ docs/ 2>/dev/null || true
fi