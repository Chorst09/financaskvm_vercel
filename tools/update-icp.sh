#!/usr/bin/env bash
# Bootstrap/update from the official GitHub repository, then deploy on the ICP VPS.
set -euo pipefail
REPOSITORY=https://github.com/Chorst09/financaskvm_vercel.git
CHECKOUT=/opt/financaszen-github

for command in git docker curl flock; do
  command -v "$command" >/dev/null || { echo "Comando necessario ausente: $command" >&2; exit 1; }
done
test -r /opt/financaszen-config/app.env || { echo 'Configuracao app.env nao encontrada.' >&2; exit 1; }
exec 9>/opt/financaszen-deploy.lock
flock -n 9 || { echo 'Outro deploy esta em andamento.' >&2; exit 1; }

if [ ! -e "$CHECKOUT" ]; then
  git clone --branch main --single-branch "$REPOSITORY" "$CHECKOUT"
fi
git -C "$CHECKOUT" rev-parse --is-inside-work-tree >/dev/null
ACTUAL_ROOT=$(git -C "$CHECKOUT" rev-parse --show-toplevel)
test "$ACTUAL_ROOT" = "$CHECKOUT" || { echo 'Diretorio de checkout inesperado.' >&2; exit 1; }
ACTUAL_REMOTE=$(git -C "$CHECKOUT" remote get-url origin)
case "$ACTUAL_REMOTE" in
  "$REPOSITORY"|https://github.com/Chorst09/financaskvm_vercel|git@github.com:Chorst09/financaskvm_vercel.git) ;;
  *) echo 'O remoto origin nao corresponde ao repositorio oficial.' >&2; exit 1 ;;
esac
test -z "$(git -C "$CHECKOUT" status --porcelain)" || { echo 'Checkout com alteracoes locais. Nada sera sobrescrito.' >&2; exit 1; }
test "$(git -C "$CHECKOUT" branch --show-current)" = main || { echo 'O checkout deve estar na branch main.' >&2; exit 1; }
git -C "$CHECKOUT" pull --ff-only origin main
REVISION=$(git -C "$CHECKOUT" rev-parse --short=12 HEAD)
VERSION="$REVISION-$(date -u +%Y%m%d%H%M%S)"
echo "Publicando revisao $REVISION"
bash "$CHECKOUT/tools/deploy-icp.sh" "$VERSION"
