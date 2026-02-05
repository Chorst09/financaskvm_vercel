#!/bin/bash

# ============================================
# QUICK FIX: Login Issue
# ============================================
# This script fixes the login issue in one go

set -e

echo ""
echo "═══════════════════════════════════════════════════════"
echo "🔐 FIXING LOGIN ISSUE"
echo "═══════════════════════════════════════════════════════"
echo ""

APP_DIR="/root/financaskvm"
DB_PASSWORD="00Wab7mYk062ICGz0GFVKRD5D0sBj6vHiN41HGq5z6ONlEnlLVbI47lTpAwZKVt7"

# Step 1: Ensure PostgreSQL is running
echo "📋 Step 1: Ensuring PostgreSQL is running..."
if ! systemctl is-active --quiet postgresql; then
    echo "🔄 Starting PostgreSQL..."
    systemctl start postgresql
    sleep 2
fi
echo "✅ PostgreSQL is running"
echo ""

# Step 2: Test database connection
echo "📋 Step 2: Testing database connection..."
if PGPASSWORD="$DB_PASSWORD" psql -h 127.0.0.1 -U postgres -d postgres -c "SELECT 1" > /dev/null 2>&1; then
    echo "✅ Database connection successful"
else
    echo "❌ Database connection failed"
    exit 1
fi
echo ""

# Step 3: Navigate to app directory
echo "📋 Step 3: Navigating to application directory..."
cd "$APP_DIR"
echo "✅ In: $(pwd)"
echo ""

# Step 4: Run diagnostic
echo "📋 Step 4: Running diagnostic..."
echo ""
npx tsx SCRIPTS/diagnose-login-issue.ts
echo ""

# Step 5: Ask if seed is needed
echo "📋 Step 5: Checking if seed is needed..."
USER_COUNT=$(PGPASSWORD="$DB_PASSWORD" psql -h 127.0.0.1 -U postgres -d postgres -t -c "SELECT COUNT(*) FROM \"User\";" 2>/dev/null || echo "0")

if [ "$USER_COUNT" -eq 0 ]; then
    echo "⚠️  No users found. Running seed..."
    echo ""
    npx prisma db seed
    echo ""
else
    echo "✅ Users already exist ($USER_COUNT users)"
    echo ""
fi

# Step 6: Restart application
echo "📋 Step 6: Restarting application..."
pm2 restart financaskvm
sleep 2
echo "✅ Application restarted"
echo ""

# Step 7: Show status
echo "📋 Step 7: Application status..."
pm2 status
echo ""

# Step 8: Success message
echo "═══════════════════════════════════════════════════════"
echo "✅ LOGIN FIX COMPLETE!"
echo "═══════════════════════════════════════════════════════"
echo ""
echo "📝 TEST CREDENTIALS:"
echo ""
echo "   Email: chorstconsult@gmail.com"
echo "   Password: Chorst@2025"
echo ""
echo "🌐 Access URL:"
echo "   http://financaskvm.72.60.195.200.sslip.io:3000/auth/signin"
echo ""
echo "📊 View logs:"
echo "   pm2 logs financaskvm"
echo ""
