#!/bin/bash

# ============================================
# FIX LOGIN - DIRECT EXECUTION
# ============================================
# Execute directly on server without Coolify

set -e

echo ""
echo "═══════════════════════════════════════════════════════"
echo "🔐 FIXING LOGIN - DIRECT EXECUTION"
echo "═══════════════════════════════════════════════════════"
echo ""

APP_DIR="/root/financaskvm"
DB_PASSWORD="00Wab7mYk062ICGz0GFVKRD5D0sBj6vHiN41HGq5z6ONlEnlLVbI47lTpAwZKVt7"

# Step 1: Ensure PostgreSQL is running
echo "📋 Step 1: Ensuring PostgreSQL is running..."
systemctl start postgresql 2>/dev/null || true
sleep 2

if systemctl is-active --quiet postgresql; then
    echo "✅ PostgreSQL is running"
else
    echo "❌ PostgreSQL failed to start"
    exit 1
fi
echo ""

# Step 2: Navigate to app
echo "📋 Step 2: Navigating to app directory..."
cd "$APP_DIR"
echo "✅ In: $(pwd)"
echo ""

# Step 3: Check if node_modules exists
echo "📋 Step 3: Checking dependencies..."
if [ ! -d "node_modules" ]; then
    echo "🔄 Installing dependencies..."
    npm install --production
fi
echo "✅ Dependencies ready"
echo ""

# Step 4: Generate Prisma
echo "📋 Step 4: Generating Prisma client..."
npx prisma generate
echo "✅ Prisma generated"
echo ""

# Step 5: Check users
echo "📋 Step 5: Checking users in database..."
USER_COUNT=$(PGPASSWORD="$DB_PASSWORD" psql -h 127.0.0.1 -U postgres -d postgres -t -c "SELECT COUNT(*) FROM \"User\";" 2>/dev/null || echo "0")
echo "📊 Users in database: $USER_COUNT"
echo ""

# Step 6: Run seed if needed
if [ "$USER_COUNT" -eq 0 ]; then
    echo "📋 Step 6: Running seed (no users found)..."
    npx prisma db seed
    echo "✅ Seed completed"
else
    echo "✅ Users already exist, skipping seed"
fi
echo ""

# Step 7: Restart PM2
echo "📋 Step 7: Restarting application..."
pm2 restart financaskvm
sleep 3
echo "✅ Application restarted"
echo ""

# Step 8: Check status
echo "📋 Step 8: Application status..."
pm2 status
echo ""

# Step 9: Show logs
echo "📋 Step 9: Recent logs (last 20 lines)..."
echo ""
pm2 logs financaskvm --lines 20 --nostream 2>/dev/null | tail -20 || echo "No logs"
echo ""

# Step 10: Final message
echo "═══════════════════════════════════════════════════════"
echo "✅ DONE!"
echo "═══════════════════════════════════════════════════════"
echo ""
echo "📝 TEST CREDENTIALS:"
echo "   Email: chorstconsult@gmail.com"
echo "   Password: Chorst@2025"
echo ""
echo "🌐 URL:"
echo "   http://financaskvm.72.60.195.200.sslip.io:3000/auth/signin"
echo ""
echo "📊 If login still fails:"
echo "   1. Check logs: pm2 logs financaskvm"
echo "   2. Verify users: psql -h 127.0.0.1 -U postgres -d postgres -c \"SELECT email FROM \\\"User\\\";\""
echo "   3. Restart: pm2 restart financaskvm"
echo ""
