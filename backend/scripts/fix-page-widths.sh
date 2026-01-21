#!/bin/bash

# Script para corrigir larguras de todas as páginas

echo "🔧 Corrigindo larguras das páginas..."

# Lista de páginas principais
pages=(
  "src/app/(protected)/settings/page.tsx"
  "src/app/(protected)/home/page.tsx"
  "src/app/(protected)/previsto-vs-realizado/page.tsx"
  "src/app/(protected)/financial-goals/page.tsx"
  "src/app/(protected)/monthly-analysis/page.tsx"
  "src/app/(protected)/transactions/page.tsx"
  "src/app/(protected)/renovations/page.tsx"
  "src/app/(protected)/vehicles/page.tsx"
  "src/app/(protected)/forecasts/page.tsx"
  "src/app/(protected)/categories/page.tsx"
  "src/app/(protected)/travel/page.tsx"
  "src/app/(protected)/analytics/page.tsx"
  "src/app/(protected)/investments/page.tsx"
)

for page in "${pages[@]}"; do
  if [ -f "$page" ]; then
    echo "Corrigindo: $page"
    
    # Adicionar w-full e p-8 no container principal
    sed -i '' 's/className="space-y-6"/className="w-full p-8 space-y-6"/g' "$page"
    sed -i '' 's/className="w-full max-w-full space-y-/className="w-full p-8 space-y-/g' "$page"
    sed -i '' 's/className="max-w-/className="w-full p-8 /g' "$page"
    
    # Remover max-w constraints
    sed -i '' 's/max-w-7xl//g' "$page"
    sed -i '' 's/max-w-6xl//g' "$page"
    sed -i '' 's/max-w-5xl//g' "$page"
    sed -i '' 's/max-w-4xl//g' "$page"
    
    # Reduzir espaçamentos excessivos
    sed -i '' 's/space-y-12/space-y-6/g' "$page"
    sed -i '' 's/space-y-16/space-y-6/g' "$page"
    sed -i '' 's/space-y-24/space-y-6/g' "$page"
    sed -i '' 's/gap-12/gap-4/g' "$page"
    sed -i '' 's/gap-16/gap-4/g' "$page"
    sed -i '' 's/gap-24/gap-4/g' "$page"
    
    echo "✅ $page corrigido"
  else
    echo "⚠️  $page não encontrado"
  fi
done

echo ""
echo "✅ Correção concluída!"
echo "🔄 Reinicie o servidor: npm run dev"
