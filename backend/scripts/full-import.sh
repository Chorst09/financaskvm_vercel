#!/bin/bash

# Script completo de importação de backup
# Executa todo o fluxo: listar usuários -> importar -> validar

set -e  # Parar em caso de erro

echo "🚀 Importação Completa de Backup"
echo "================================"
echo ""

# Verificar argumentos
if [ $# -eq 0 ]; then
  echo "❌ Erro: Nenhum argumento fornecido"
  echo ""
  echo "Uso: ./scripts/full-import.sh <USER_ID> [backup-file]"
  echo ""
  echo "Exemplos:"
  echo "  ./scripts/full-import.sh cm4xqvwxe0000uxwz1234abcd"
  echo "  ./scripts/full-import.sh cm4xqvwxe0000uxwz1234abcd custom-backup.json"
  echo ""
  echo "💡 Para descobrir o USER_ID, execute: npm run list-users"
  exit 1
fi

USER_ID=$1
BACKUP_FILE=${2:-backup.json}

echo "📋 Configuração:"
echo "   👤 User ID: $USER_ID"
echo "   📁 Arquivo: $BACKUP_FILE"
echo ""

# 1. Verificar se o arquivo existe
if [ ! -f "$BACKUP_FILE" ]; then
  echo "❌ Arquivo não encontrado: $BACKUP_FILE"
  exit 1
fi

echo "✅ Arquivo de backup encontrado"
echo ""

# 2. Confirmar com o usuário
read -p "⚠️  Deseja continuar com a importação? (s/N): " -n 1 -r
echo ""
if [[ ! $REPLY =~ ^[Ss]$ ]]; then
  echo "❌ Importação cancelada"
  exit 0
fi

echo ""

# 3. Executar importação
echo "📥 Iniciando importação..."
echo ""
npm run import-backup "$BACKUP_FILE" "$USER_ID"

if [ $? -ne 0 ]; then
  echo ""
  echo "❌ Erro durante a importação"
  exit 1
fi

echo ""
echo "================================"
echo ""

# 4. Executar validação
echo "🔍 Validando dados importados..."
echo ""
npm run validate-import "$USER_ID"

if [ $? -ne 0 ]; then
  echo ""
  echo "⚠️  Erro durante a validação"
  exit 1
fi

echo ""
echo "================================"
echo ""
echo "✨ Processo completo finalizado com sucesso!"
echo ""
echo "💡 Próximos passos:"
echo "   1. Acesse o sistema: npm run dev"
echo "   2. Faça login com o usuário"
echo "   3. Verifique os dados importados"
echo ""
