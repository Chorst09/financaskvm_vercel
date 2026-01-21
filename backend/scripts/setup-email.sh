#!/bin/bash

# Script para configurar variáveis de email na Vercel

echo "🔧 Configurando variáveis de email na Vercel..."
echo ""

# Verificar se Vercel CLI está instalado
if ! command -v vercel &> /dev/null; then
    echo "❌ Vercel CLI não encontrada!"
    echo "Instale com: npm install -g vercel"
    exit 1
fi

echo "✅ Vercel CLI encontrada"
echo ""

# Adicionar ADMIN_EMAIL
echo "📧 Configurando ADMIN_EMAIL..."
vercel env add ADMIN_EMAIL production <<EOF
chorstconsult@gmail.com
EOF

echo ""
echo "🔑 Agora você precisa adicionar a RESEND_API_KEY"
echo ""
echo "Passos:"
echo "1. Acesse: https://resend.com"
echo "2. Faça login ou crie uma conta"
echo "3. Vá em 'API Keys' no menu lateral"
echo "4. Clique em 'Create API Key'"
echo "5. Nome: 'Finanças em Mãos - Produção'"
echo "6. Permissões: ✅ Sending access"
echo "7. Clique em 'Create'"
echo "8. COPIE a API Key (formato: re_xxxxx...)"
echo ""
read -p "Cole a API Key aqui: " RESEND_KEY

if [ -z "$RESEND_KEY" ]; then
    echo "❌ API Key não fornecida!"
    exit 1
fi

echo ""
echo "📤 Adicionando RESEND_API_KEY na Vercel..."
vercel env add RESEND_API_KEY production <<EOF
$RESEND_KEY
EOF

echo ""
echo "✅ Variáveis configuradas com sucesso!"
echo ""
echo "🚀 Fazendo deploy..."
vercel --prod

echo ""
echo "✅ Deploy concluído!"
echo ""
echo "📧 Teste o envio de emails:"
echo "1. Acesse seu site"
echo "2. Cadastre um novo usuário"
echo "3. Verifique o email: chorstconsult@gmail.com"
echo ""
