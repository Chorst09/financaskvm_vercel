#!/bin/bash

# Script de Migração de Dados - Backup 2026-01-26
# 
# Este script executa a migração dos dados do backup para o banco de dados.
#
# Uso: ./scripts/migrate-backup-2026-01-26.sh

set -e

echo "🚀 Iniciando Migração de Dados - Backup 2026-01-26"
echo "=================================================="

# Verificar se está no diretório correto
if [ ! -f "backend/package.json" ]; then
    echo "❌ Erro: Este script deve ser executado a partir do diretório raiz do projeto."
    echo "   Use: cd /caminho/do/projeto && ./scripts/migrate-backup-2026-01-26.sh"
    exit 1
fi

# Verificar se o arquivo de backup existe
BACKUP_FILE="Backup/financas-zen-backup-2026-01-26.json"
if [ ! -f "$BACKUP_FILE" ]; then
    echo "❌ Erro: Arquivo de backup não encontrado: $BACKUP_FILE"
    exit 1
fi

echo "📂 Arquivo de backup encontrado: $BACKUP_FILE"

# Mostrar informações do backup
echo ""
echo "📋 Informações do Backup:"
if command -v jq &> /dev/null; then
    jq -r '.metadata | "   - Data: \(.exportDate)\n   - Usuário: \(.userEmail)\n   - Versão: \(.version)"' "$BACKUP_FILE"
    echo ""
    echo "📊 Estatísticas:"
    jq -r '.stats | "   - Transações: \(.transactions)\n   - Contas: \(.bankAccounts)\n   - Cartões: \(.creditCards)\n   - Veículos: \(.vehicles)\n   - Previsões: \(.forecasts)\n   - Categorias: \(.categories)"' "$BACKUP_FILE"
else
    echo "   (Instale jq para ver informações detalhadas)"
fi

# Verificar dependências
echo ""
echo "🔍 Verificando dependências..."

# Verificar Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Erro: Node.js não está instalado."
    exit 1
fi
echo "✅ Node.js: $(node --version)"

# Verificar npm
if ! command -v npm &> /dev/null; then
    echo "❌ Erro: npm não está instalado."
    exit 1
fi
echo "✅ npm: $(npm --version)"

# Verificar se as dependências do backend estão instaladas
echo ""
echo "📦 Verificando dependências do backend..."
if [ ! -d "backend/node_modules" ]; then
    echo "⚠️  Dependências do backend não instaladas. Instalando..."
    cd backend
    npm install
    cd ..
fi

# Confirmar início da migração
echo ""
echo "⚠️  ATENÇÃO: Este processo irá migrar os dados do backup para o banco de dados."
echo "   Os dados existentes podem ser sobrescritos."
echo ""
read -p "Deseja continuar? (s/n): " -n 1 -r
echo ""

if [[ ! $REPLY =~ ^[Ss]$ ]]; then
    echo "❌ Migração cancelada pelo usuário."
    exit 0
fi

# Executar migração
echo ""
echo "🚀 Executando migração..."
cd backend

# Executar o script de migração
npx ts-node scripts/migrate-backup-2026-01-26.ts

# Voltar ao diretório original
cd ..

echo ""
echo "✅ Migração concluída!"
echo ""
echo "📝 Próximos passos:"
echo "   1. Verifique se os dados foram migrados corretamente"
echo "   2. Acesse a aplicação e valide as informações"
echo "   3. Se necessário, execute o rollback seguindo as instruções em README/MIGRACAO_DADOS_2026-01-26.md"
