#!/bin/bash

echo "🚀 Fazendo deploy para Vercel..."
echo ""

# Verificar se há mudanças não commitadas
if [[ -n $(git status -s) ]]; then
    echo "⚠️  Há mudanças não commitadas. Faça commit primeiro."
    exit 1
fi

# Fazer push para o repositório neon (conectado ao Vercel)
echo "📤 Enviando para repositório neon (GestaoFinBK_NEON)..."
git push neon main

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Deploy enviado com sucesso!"
    echo "🔗 Acesse: https://vercel.com/team_Z4Ia6sKwZeIaZg4SH65Tkwii/gestao-fin-bk-neon"
    echo ""
    echo "⏳ O Vercel irá fazer o deploy automaticamente em alguns minutos."
else
    echo ""
    echo "❌ Erro ao fazer push. Verifique suas credenciais."
    exit 1
fi
