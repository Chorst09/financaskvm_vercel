#!/bin/bash

# ============================================
# TEST CREDENTIALS ENDPOINT
# ============================================
# This script tests the NextAuth credentials endpoint

echo ""
echo "═══════════════════════════════════════════════════════"
echo "🧪 TESTING CREDENTIALS ENDPOINT"
echo "═══════════════════════════════════════════════════════"
echo ""

# Configuration
BASE_URL="http://financaskvm.72.60.195.200.sslip.io:3000"
EMAIL="chorstconsult@gmail.com"
PASSWORD="Chorst@2025"

echo "📋 Configuration:"
echo "   Base URL: $BASE_URL"
echo "   Email: $EMAIL"
echo "   Password: $PASSWORD"
echo ""

# Test 1: Check if server is responding
echo "📋 Test 1: Checking if server is responding..."
if curl -s -o /dev/null -w "%{http_code}" "$BASE_URL" | grep -q "200\|301\|302\|404"; then
    echo "✅ Server is responding"
else
    echo "❌ Server is not responding"
    echo "   Try: pm2 restart financaskvm"
    exit 1
fi
echo ""

# Test 2: Check signin page
echo "📋 Test 2: Checking signin page..."
SIGNIN_STATUS=$(curl -s -o /dev/null -w "%{http_code}" "$BASE_URL/auth/signin")
if [ "$SIGNIN_STATUS" = "200" ]; then
    echo "✅ Signin page is accessible (HTTP $SIGNIN_STATUS)"
else
    echo "⚠️  Signin page returned HTTP $SIGNIN_STATUS"
fi
echo ""

# Test 3: Test credentials endpoint
echo "📋 Test 3: Testing credentials endpoint..."
echo "   Sending POST request to: $BASE_URL/api/auth/callback/credentials"
echo ""

RESPONSE=$(curl -s -X POST "$BASE_URL/api/auth/callback/credentials" \
  -H "Content-Type: application/json" \
  -d "{
    \"email\": \"$EMAIL\",
    \"password\": \"$PASSWORD\"
  }")

echo "Response:"
echo "$RESPONSE" | jq . 2>/dev/null || echo "$RESPONSE"
echo ""

# Test 4: Check for errors
if echo "$RESPONSE" | grep -q "error\|Error\|401\|Unauthorized"; then
    echo "❌ Credentials endpoint returned an error"
    echo ""
    echo "Possible causes:"
    echo "1. User doesn't exist in database"
    echo "2. Password is incorrect"
    echo "3. Database is not accessible"
    echo ""
    echo "To fix:"
    echo "1. Run: npx tsx SCRIPTS/diagnose-login-issue.ts"
    echo "2. Run: npx prisma db seed"
    echo "3. Run: pm2 restart financaskvm"
else
    echo "✅ Credentials endpoint responded successfully"
fi
echo ""

# Test 5: Check application logs
echo "📋 Test 5: Recent application logs:"
echo ""
pm2 logs financaskvm --lines 20 --nostream 2>/dev/null | tail -20 || echo "   (No logs available)"
echo ""

echo "═══════════════════════════════════════════════════════"
echo "✅ TEST COMPLETE"
echo "═══════════════════════════════════════════════════════"
echo ""
