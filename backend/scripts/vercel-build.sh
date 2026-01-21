#!/bin/bash
set -e

echo "🔧 Gerando Prisma Client..."
npx prisma generate

echo "🗄️ Aplicando migrations..."
npx prisma migrate deploy || echo "⚠️ Migrations falharam, continuando..."

echo "🏗️ Building Next.js..."
npm run build

echo "✅ Build concluído!"
