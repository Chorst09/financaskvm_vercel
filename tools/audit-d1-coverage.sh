#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

echo "=== D1 Coverage Audit ==="
echo "Project: $(basename "$ROOT_DIR")"
echo "Date: $(date -u +"%Y-%m-%dT%H:%M:%SZ")"
echo

total_api_routes="$(rg --files src/app/api | wc -l | tr -d ' ')"
routes_with_prisma="$(rg -l "from '@/lib/prisma'" src/app/api | wc -l | tr -d ' ')"
routes_with_auth_old="$(rg -l "from '@/lib/auth'" src/app/api | wc -l | tr -d ' ')"
routes_with_auth_d1="$(rg -l "from '@/lib/auth-d1'" src/app/api | wc -l | tr -d ' ')"
write_ops_prisma_files="$(rg -l 'prisma\..*(create|update|delete|upsert|\$transaction|\$executeRaw|\$queryRaw|updateMany|deleteMany)' src/app/api src/lib | wc -l | tr -d ' ')"
d1_query_files="$(rg -l "queryD1|executeD1|findUserByEmail|findUserById" src/app/api src/lib | wc -l | tr -d ' ')"

echo "Total API routes:            $total_api_routes"
echo "Routes importing Prisma:     $routes_with_prisma"
echo "Routes importing auth old:   $routes_with_auth_old"
echo "Routes importing auth-d1:    $routes_with_auth_d1"
echo "Files with Prisma write ops: $write_ops_prisma_files"
echo "Files with D1 queries:       $d1_query_files"
echo

echo "--- Routes using auth-d1 ---"
rg -l "from '@/lib/auth-d1'" src/app/api | sort || true
echo

echo "--- Routes using auth old ---"
rg -l "from '@/lib/auth'" src/app/api | sort || true
echo

echo "--- Routes using Prisma ---"
rg -l "from '@/lib/prisma'" src/app/api | sort || true
echo

echo "--- Prisma models referenced in src/app/api + src/lib ---"
rg -o -N "prisma\\.[A-Za-z0-9_]+" src/app/api src/lib -S \
  | sed -E 's/.*prisma\\.//' \
  | sort -u || true
echo

echo "=== End Audit ==="
