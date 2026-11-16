#!/usr/bin/env bash
#
# deploy.sh — Commit, push e acompanha o deploy do FinancasZen
# Uso: ./deploy.sh [mensagem do commit] [domínio alternativo]
#
set -euo pipefail

DOMAIN_PADRAO="https://www.financaszen.com.br"
MSG="${1:-atualizacao $(date '+%d/%m/%Y %H:%M')}"
DOMAIN="${2:-$DOMAIN_PADRAO}"

cd "$(dirname "$0")"

echo "==> git add ."
git add .

if git diff --cached --quiet; then
  echo "Nenhuma alteração para commitar. Encerrando."
  exit 0
fi

echo "==> git commit: $MSG"
git commit -m "$MSG"

echo "==> git push origin HEAD"
git push origin HEAD

if [ "$DOMAIN" != "$DOMAIN_PADRAO" ]; then
  echo "==> Disparando deploy manual para domínio alternativo: $DOMAIN"
  gh workflow run deploy.yml -f domain="$DOMAIN"
  sleep 5
  RUN_ID=$(gh run list --workflow=deploy.yml --limit 1 --json databaseId --jq '.[0].databaseId')
else
  echo "==> Aguardando o run do push..."
  sleep 8
  RUN_ID=$(gh run list --workflow=deploy.yml --limit 1 --json databaseId --jq '.[0].databaseId')
fi

echo "==> Acompanhando run $RUN_ID (logs em tempo real; Ctrl+C não cancela o deploy)"
gh run watch "$RUN_ID" --exit-status
