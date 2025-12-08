#!/bin/bash

# Script de teste para importação de backup
# Este script demonstra o fluxo completo de importação

echo "🧪 Teste de Importação de Backup"
echo "================================"
echo ""

# 1. Verificar se o arquivo de backup existe
if [ ! -f "backup.json" ]; then
  echo "❌ Arquivo backup.json não encontrado!"
  echo "💡 Certifique-se de que o arquivo backup.json está na raiz do projeto."
  exit 1
fi

echo "✅ Arquivo backup.json encontrado"
echo ""

# 2. Listar usuários disponíveis
echo "📋 Listando usuários disponíveis..."
echo ""
npm run list-users

echo ""
echo "================================"
echo ""
echo "Para importar o backup, execute:"
echo "  npm run import-backup backup.json <USER_ID>"
echo ""
echo "Substitua <USER_ID> pelo ID do usuário listado acima."
echo ""
