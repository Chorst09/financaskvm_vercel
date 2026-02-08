#!/bin/bash

# ============================================
# DEPLOY MANUAL - KVM
# ============================================
# Execute this script to deploy to KVM server

set -e

echo ""
echo "═══════════════════════════════════════════════════════"
echo "🚀 DEPLOY MANUAL - KVM"
echo "═══════════════════════════════════════════════════════"
echo ""

SERVER="root@72.60.195.200"
APP_DIR="/root/financaskvm"

echo "📋 Step 1: Connecting to server..."
echo "   Server: $SERVER"
echo "   App Dir: $APP_DIR"
echo ""

ssh "$SERVER" << 'DEPLOY_SCRIPT'
#!/bin/bash

set -e

APP_DIR="/root/financaskvm"
DB_PASSWORD="00Wab7mYk062ICGz0GFVKRD5D0sBj6vHiN41HGq5z6ONlEnlLVbI47lTpAwZKVt7"

echo "📋 Step 1: Navigating to app directory..."
cd "$APP_DIR"
echo "✅ In: $(pwd)"
echo ""

echo "📋 Step 2: Pulling latest code from GitHub..."
git pull origin main
echo "✅ Code pulled"
echo ""

echo "📋 Step 3: Installing dependencies..."
# Prisma CLI lives in devDependencies; production-only install breaks `postinstall`/build.
npm ci --legacy-peer-deps
echo "✅ Dependencies installed"
echo ""

echo "📋 Step 4: Generating Prisma client..."
npx prisma generate
echo "✅ Prisma generated"
echo ""

echo "📋 Step 5: Building application..."
npm run build
echo "✅ Build complete"
echo ""

echo "📋 Step 6: Restarting application..."
pm2 restart financaskvm
sleep 3
echo "✅ Application restarted"
echo ""

echo "📋 Step 7: Checking status..."
pm2 status
echo ""

echo "📋 Step 8: Recent logs..."
pm2 logs financaskvm --lines 20 --nostream 2>/dev/null | tail -20 || echo "No logs"
echo ""

echo "═══════════════════════════════════════════════════════"
echo "✅ DEPLOY COMPLETE!"
echo "═══════════════════════════════════════════════════════"
echo ""
echo "🌐 URL:"
echo "   http://financaskvm.72.60.195.200.sslip.io:3000"
echo ""
echo "📝 TEST CREDENTIALS:"
echo "   Email: chorstconsult@gmail.com"
echo "   Senha: Chorst@2025"
echo ""

DEPLOY_SCRIPT

echo ""
echo "✅ Deploy finished!"
echo ""
