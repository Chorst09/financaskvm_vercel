#!/bin/bash

echo "🚀 Iniciando separação Frontend/Backend..."

# Criar estrutura do backend
echo "📁 Criando estrutura do backend..."
mkdir -p backend/src/{controllers,services,repositories,middleware,routes,types,utils,config}
mkdir -p backend/{tests,docs}

# Criar estrutura do frontend
echo "📁 Criando estrutura do frontend..."
mkdir -p frontend/src/{app,components,hooks,lib,types,styles}
mkdir -p frontend/{public,tests}

# Mover Prisma para backend
echo "🗄️ Movendo Prisma para backend..."
cp -r prisma backend/
cp -r scripts backend/

# Configurar package.json do backend
echo "📦 Configurando backend..."
cd backend
npm init -y
npm install express cors helmet morgan compression dotenv
npm install -D @types/express @types/cors @types/node typescript ts-node nodemon
cd ..

# Configurar package.json do frontend
echo "📦 Configurando frontend..."
cd frontend
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"
cd ..

echo "✅ Estrutura básica criada!"
echo "📝 Próximo: Migrar APIs para Express"