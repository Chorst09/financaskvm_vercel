#!/bin/bash

# ============================================
# FIX DATABASE AND SEED SCRIPT
# ============================================
# This script fixes PostgreSQL connection issues
# and seeds the database with test data

set -e

echo "═══════════════════════════════════════════════════════"
echo "🔧 DATABASE FIX AND SEED SCRIPT"
echo "═══════════════════════════════════════════════════════"
echo ""

# Configuration
APP_DIR="/root/financaskvm"
DB_HOST="127.0.0.1"
DB_PORT="5432"
DB_USER="postgres"
DB_PASSWORD="00Wab7mYk062ICGz0GFVKRD5D0sBj6vHiN41HGq5z6ONlEnlLVbI47lTpAwZKVt7"
DB_NAME="postgres"

echo "📋 STEP 1: Verify PostgreSQL is Running"
echo "───────────────────────────────────────"

# Check if PostgreSQL service is running
if systemctl is-active --quiet postgresql; then
    echo "✅ PostgreSQL is running"
else
    echo "❌ PostgreSQL is not running"
    echo "🔄 Starting PostgreSQL..."
    systemctl start postgresql
    sleep 3
    if systemctl is-active --quiet postgresql; then
        echo "✅ PostgreSQL started successfully"
    else
        echo "❌ Failed to start PostgreSQL"
        exit 1
    fi
fi

echo ""
echo "📋 STEP 2: Check PostgreSQL Connection"
echo "───────────────────────────────────────"

# Test connection
if PGPASSWORD="$DB_PASSWORD" psql -h "$DB_HOST" -U "$DB_USER" -d "$DB_NAME" -c "SELECT 1" > /dev/null 2>&1; then
    echo "✅ PostgreSQL connection successful"
else
    echo "❌ PostgreSQL connection failed"
    echo "🔍 Checking PostgreSQL status..."
    systemctl status postgresql
    exit 1
fi

echo ""
echo "📋 STEP 3: Navigate to Application Directory"
echo "───────────────────────────────────────────"

if [ ! -d "$APP_DIR" ]; then
    echo "❌ Application directory not found: $APP_DIR"
    exit 1
fi

cd "$APP_DIR"
echo "✅ Changed to: $(pwd)"

echo ""
echo "📋 STEP 4: Verify Environment Configuration"
echo "──────────────────────────────────────────"

if [ ! -f ".env.production" ]; then
    echo "❌ .env.production not found"
    exit 1
fi

echo "✅ .env.production exists"

# Check DATABASE_URL
if grep -q "DATABASE_URL" .env.production; then
    echo "✅ DATABASE_URL configured"
    # Show masked version
    grep "DATABASE_URL" .env.production | sed 's/:.*/:[MASKED]/g'
else
    echo "❌ DATABASE_URL not found in .env.production"
    exit 1
fi

echo ""
echo "📋 STEP 5: Generate Prisma Client"
echo "─────────────────────────────────"

echo "🔄 Running: npx prisma generate"
npx prisma generate

if [ $? -eq 0 ]; then
    echo "✅ Prisma client generated successfully"
else
    echo "❌ Failed to generate Prisma client"
    exit 1
fi

echo ""
echo "📋 STEP 6: Push Database Schema"
echo "───────────────────────────────"

echo "🔄 Running: npx prisma db push"
npx prisma db push --skip-generate

if [ $? -eq 0 ]; then
    echo "✅ Database schema pushed successfully"
else
    echo "❌ Failed to push database schema"
    exit 1
fi

echo ""
echo "📋 STEP 7: Execute Database Seed"
echo "────────────────────────────────"

echo "🔄 Running: npx prisma db seed"
npx prisma db seed

if [ $? -eq 0 ]; then
    echo "✅ Database seed executed successfully"
else
    echo "❌ Failed to execute database seed"
    exit 1
fi

echo ""
echo "📋 STEP 8: Verify Test Users Created"
echo "────────────────────────────────────"

echo "🔍 Checking users in database..."

USERS_COUNT=$(PGPASSWORD="$DB_PASSWORD" psql -h "$DB_HOST" -U "$DB_USER" -d "$DB_NAME" -t -c "SELECT COUNT(*) FROM \"User\";" 2>/dev/null || echo "0")

echo "📊 Total users in database: $USERS_COUNT"

if [ "$USERS_COUNT" -gt 0 ]; then
    echo "✅ Users found in database"
    echo ""
    echo "📝 Users created:"
    PGPASSWORD="$DB_PASSWORD" psql -h "$DB_HOST" -U "$DB_USER" -d "$DB_NAME" -c "SELECT id, email, role, status FROM \"User\" LIMIT 10;" 2>/dev/null || true
else
    echo "⚠️  No users found in database"
fi

echo ""
echo "📋 STEP 9: Restart Application"
echo "──────────────────────────────"

echo "🔄 Restarting PM2 process: financaskvm"
pm2 restart financaskvm

sleep 2

if pm2 list | grep -q "financaskvm.*online"; then
    echo "✅ Application restarted successfully"
else
    echo "⚠️  Application may not be running"
    echo "🔍 Checking PM2 status..."
    pm2 status
fi

echo ""
echo "═══════════════════════════════════════════════════════"
echo "✅ DATABASE FIX AND SEED COMPLETED!"
echo "═══════════════════════════════════════════════════════"
echo ""
echo "📝 TEST CREDENTIALS:"
echo ""
echo "   👤 ADMIN:"
echo "      Email: chorstconsult@gmail.com"
echo "      Password: Chorst@2025"
echo ""
echo "   👤 TEST USER:"
echo "      Email: teste@financaskvm.com"
echo "      Password: Chorst@2025"
echo ""
echo "🌐 Access URL:"
echo "   http://financaskvm.72.60.195.200.sslip.io:3000/auth/signin"
echo ""
echo "📊 Application Logs:"
echo "   pm2 logs financaskvm"
echo ""
