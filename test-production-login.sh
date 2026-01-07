#!/bin/bash

echo "🔍 Testando debug público..."
curl -s "https://financas-neon.vercel.app/api/debug-public" | jq

echo ""
echo "🔍 Testando login simples com teste@financas.com..."
curl -s -X POST "https://financas-neon.vercel.app/api/simple-login" \
  -H "Content-Type: application/json" \
  -d '{"email":"teste@financas.com","password":"teste123"}' | jq

echo ""
echo "🔍 Testando login simples com admin@teste.com..."
curl -s -X POST "https://financas-neon.vercel.app/api/simple-login" \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@teste.com","password":"teste123"}' | jq