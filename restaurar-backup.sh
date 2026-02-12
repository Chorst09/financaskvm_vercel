#!/bin/bash

echo " Iniciando restauração remota do backup de 2026-02-11..."
echo ""

ssh root@72.60.195.200 << 'EOF'

echo "🔄 RESTAURANDO BACKUP - 2026-02-11 (no servidor)"
echo "=============================================="
echo ""

BACKUP_FILE="/root/financaskvm/Backup/financas-zen-backup-2026-02-11.json"

# Verificar se o arquivo existe
if [ ! -f "$BACKUP_FILE" ]; then
    echo "❌ Arquivo de backup não encontrado: $BACKUP_FILE"
    exit 1
fi

echo "📁 Arquivo de backup encontrado: $BACKUP_FILE"
echo ""

# Verificar se a aplicação está rodando
if ! pm2 list | grep -q "financaskvm.*online"; then
    echo "❌ Aplicação não está rodando. Inicie com: pm2 start financaskvm"
    exit 1
fi

echo "✅ Aplicação 'financaskvm' está rodando via PM2"
echo ""

# Fazer upload do backup via API
echo "📤 Enviando backup para a API de importação..."
echo ""

# Usar a API de importação interna da aplicação
RESPONSE=$(curl -s -X POST http://localhost:3000/api/backup/import \
  -H "Content-Type: application/json" \
  -d @"$BACKUP_FILE")

echo "📦 Resposta da API:"
echo "$RESPONSE"
echo ""

# Verificar se foi bem-sucedido
if echo "$RESPONSE" | grep -q "success\|sucesso"; then
    echo "✅ Backup restaurado com sucesso!"
    echo ""
    echo "🎉 Dados que podem ter sido restaurados (verifique a resposta da API):"
    echo "  - Usuários, Transações, Categorias, Contas, Cartões, etc."
    echo ""
    echo "🌐 Acesse a aplicação para verificar: http://72.60.195.200"
else
    echo "⚠️  Possível erro na restauração. Verifique a resposta acima."
    echo ""
    echo "💡 Alternativa: Restaure manualmente pela interface web:"
    echo "   1. Acesse: http://72.60.195.200"
    echo "   2. Faça login"
    echo "   3. Vá em Configurações → Backup"
    echo "   4. Clique em 'Importar Backup'"
    echo "   5. Selecione o arquivo: Backup/financas-zen-backup-2026-02-11.json"
fi

echo ""
echo "=============================================="

EOF

echo ""
echo "✅ Operação de restauração remota concluída."
