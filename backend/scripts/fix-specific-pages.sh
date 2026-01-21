#!/bin/bash

# Script para ajustar páginas específicas baseado no padrão de Previsões

echo "🔧 Ajustando páginas específicas..."

# Função para ajustar uma página
fix_page() {
  local file=$1
  local page_name=$2
  
  if [ -f "$file" ]; then
    echo "Ajustando: $page_name"
    
    # Procurar e substituir o container principal
    # Padrão: return ( seguido de <div className="..."
    perl -i -pe 's/(return\s*\(\s*<div\s+className=")[^"]*(")/\1w-full p-8 space-y-6\2/g' "$file"
    
    echo "✅ $page_name ajustado"
  else
    echo "⚠️  $file não encontrado"
  fi
}

# Ajustar páginas específicas
fix_page "src/app/(protected)/monthly-analysis/page.tsx" "Análise Mensal"
fix_page "src/app/(protected)/previsto-vs-realizado/page.tsx" "Previsto vs Realizado"
fix_page "src/app/(protected)/investments/page.tsx" "Investimentos"
fix_page "src/app/(protected)/renovations/page.tsx" "Reformas"
fix_page "src/app/(protected)/travel/page.tsx" "Viagens e Lazer"
fix_page "src/app/(protected)/vehicles/page.tsx" "Veículos"

echo ""
echo "✅ Ajustes concluídos!"
