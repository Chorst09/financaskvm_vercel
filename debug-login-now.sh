#!/bin/bash

# ============================================
# DEBUG LOGIN ISSUE - QUICK DIAGNOSIS
# ============================================

set -e

echo ""
echo "═══════════════════════════════════════════════════════"
echo "🔍 DEBUG LOGIN ISSUE"
echo "═══════════════════════════════════════════════════════"
echo ""

APP_DIR="/root/financaskvm"
DB_PASSWORD="00Wab7mYk062ICGz0GFVKRD5D0sBj6vHiN41HGq5z6ONlEnlLVbI47lTpAwZKVt7"

# Step 1: Check PostgreSQL
echo "📋 Step 1: Checking PostgreSQL..."
if systemctl is-active --quiet postgresql; then
    echo "✅ PostgreSQL is running"
else
    echo "❌ PostgreSQL is NOT running"
    echo "🔄 Starting PostgreSQL..."
    systemctl start postgresql
    sleep 2
fi
echo ""

# Step 2: Test database connection
echo "📋 Step 2: Testing database connection..."
if PGPASSWORD="$DB_PASSWORD" psql -h 127.0.0.1 -U postgres -d postgres -c "SELECT 1" > /dev/null 2>&1; then
    echo "✅ Database connection successful"
else
    echo "❌ Database connection FAILED"
    exit 1
fi
echo ""

# Step 3: Check users in database
echo "📋 Step 3: Checking users in database..."
USER_COUNT=$(PGPASSWORD="$DB_PASSWORD" psql -h 127.0.0.1 -U postgres -d postgres -t -c "SELECT COUNT(*) FROM \"User\";" 2>/dev/null || echo "0")
echo "📊 Total users: $USER_COUNT"
echo ""

if [ "$USER_COUNT" -eq 0 ]; then
    echo "❌ NO USERS IN DATABASE!"
    echo ""
    echo "Running seed now..."
    cd "$APP_DIR"
    npx prisma db seed
    echo ""
    USER_COUNT=$(PGPASSWORD="$DB_PASSWORD" psql -h 127.0.0.1 -U postgres -d postgres -t -c "SELECT COUNT(*) FROM \"User\";" 2>/dev/null || echo "0")
    echo "📊 Users after seed: $USER_COUNT"
    echo ""
fi

# Step 4: Show users
echo "📋 Step 4: Users in database:"
PGPASSWORD="$DB_PASSWORD" psql -h 127.0.0.1 -U postgres -d postgres -c \
"SELECT email, role, status, password IS NOT NULL as has_password FROM \"User\" LIMIT 10;" 2>/dev/null || echo "Error querying users"
echo ""

# Step 5: Check application status
echo "📋 Step 5: Checking application status..."
pm2 status
echo ""

# Step 6: Check recent logs
echo "📋 Step 6: Recent application logs (last 30 lines):"
echo ""
pm2 logs financaskvm --lines 30 --nostream 2>/dev/null | tail -30 || echo "No logs available"
echo ""

# Step 7: Restart application
echo "📋 Step 7: Restarting application..."
pm2 restart financaskvm
sleep 3
echo "✅ Application restarted"
echo ""

# Step 8: Final status
echo "═══════════════════════════════════════════════════════"
echo "✅ DEBUG COMPLETE"
echo "═══════════════════════════════════════════════════════"
echo ""
echo "📝 TEST CREDENTIALS:"
echo "   Email: chorstconsult@gmail.com"
echo "   Password: Chorst@2025"
echo ""
echo "🌐 URL:"
echo "   http://financaskvm.72.60.195.200.sslip.io:3000/auth/signin"
echo ""
echo "📊 Next steps:"
echo "   1. Try login again"
echo "   2. If still fails, check logs: pm2 logs financaskvm"
echo "   3. Run diagnose: npx tsx SCRIPTS/diagnose-login-issue.ts"
echo ""
