#!/bin/bash

# ============================================
# FIX LOGIN REMOTELY VIA SSH
# ============================================
# Run this from your local machine to fix login on the server

set -e

echo ""
echo "═══════════════════════════════════════════════════════"
echo "🔐 FIXING LOGIN REMOTELY"
echo "═══════════════════════════════════════════════════════"
echo ""

# Configuration
SERVER="root@72.60.195.200"
APP_DIR="/root/financaskvm"

echo "📋 Configuration:"
echo "   Server: $SERVER"
echo "   App Dir: $APP_DIR"
echo ""

# Step 1: Connect and run fix script
echo "📋 Step 1: Connecting to server and running fix script..."
echo ""

ssh "$SERVER" << 'EOF'
#!/bin/bash

set -e

echo ""
echo "═══════════════════════════════════════════════════════"
echo "🔐 FIXING LOGIN ON SERVER"
echo "═══════════════════════════════════════════════════════"
echo ""

APP_DIR="/root/financaskvm"
DB_PASSWORD="00Wab7mYk062ICGz0GFVKRD5D0sBj6vHiN41HGq5z6ONlEnlLVbI47lTpAwZKVt7"

# Ensure PostgreSQL is running
echo "📋 Ensuring PostgreSQL is running..."
if ! systemctl is-active --quiet postgresql; then
    echo "🔄 Starting PostgreSQL..."
    systemctl start postgresql
    sleep 2
fi
echo "✅ PostgreSQL is running"
echo ""

# Test database connection
echo "📋 Testing database connection..."
if PGPASSWORD="$DB_PASSWORD" psql -h 127.0.0.1 -U postgres -d postgres -c "SELECT 1" > /dev/null 2>&1; then
    echo "✅ Database connection successful"
else
    echo "❌ Database connection failed"
    exit 1
fi
echo ""

# Navigate to app directory
echo "📋 Navigating to application directory..."
cd "$APP_DIR"
echo "✅ In: $(pwd)"
echo ""

# Check user count
echo "📋 Checking user count..."
USER_COUNT=$(PGPASSWORD="$DB_PASSWORD" psql -h 127.0.0.1 -U postgres -d postgres -t -c "SELECT COUNT(*) FROM \"User\";" 2>/dev/null || echo "0")
echo "📊 Users in database: $USER_COUNT"
echo ""

# Run seed if needed
if [ "$USER_COUNT" -eq 0 ]; then
    echo "📋 No users found. Running seed..."
    echo ""
    npx prisma db seed
    echo ""
else
    echo "✅ Users already exist"
    echo ""
fi

# Restart application
echo "📋 Restarting application..."
pm2 restart financaskvm
sleep 2
echo "✅ Application restarted"
echo ""

# Show status
echo "📋 Application status:"
pm2 status
echo ""

# Show credentials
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

EOF

echo ""
echo "✅ Remote fix complete!"
echo ""
echo "📝 TEST CREDENTIALS:"
echo ""
echo "   Email: chorstconsult@gmail.com"
echo "   Password: Chorst@2025"
echo ""
echo "🌐 Access URL:"
echo "   http://financaskvm.72.60.195.200.sslip.io:3000/auth/signin"
echo ""
