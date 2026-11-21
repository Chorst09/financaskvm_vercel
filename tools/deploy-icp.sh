#!/usr/bin/env bash
# Run on the ICP VPS from a reviewed checkout of the official repository.
set -euo pipefail
cd "$(dirname "$0")/.."
VERSION=${1:?Informe uma versao unica, preferencialmente o SHA do commit}
[[ "$VERSION" =~ ^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,80}$ ]] || exit 2
ENV_FILE=/opt/financaszen-config/app.env
IMAGE="financaszen:$VERSION"
PREVIOUS="financaszen-anterior-$VERSION"
CANARY="financaszen-teste-$VERSION"
test -r "$ENV_FILE"
docker inspect financaszen >/dev/null
if docker inspect "$PREVIOUS" >/dev/null 2>&1 || docker inspect "$CANARY" >/dev/null 2>&1; then
  echo 'Versao ja utilizada. Informe uma nova versao.' >&2
  exit 1
fi
docker network inspect icontainer-network >/dev/null
# Refuse missing auth/database settings without printing their contents.
docker run --rm --env-file "$ENV_FILE" --entrypoint node financaszen:admin -e '
for (const k of ["DATABASE_URL","NEXTAUTH_URL","NEXTAUTH_SECRET"]) {
  if (!process.env[k]) throw new Error("Configuracao ausente: " + k);
}
if (process.env.PORT && process.env.PORT !== "3000") throw new Error("PORT deve ser 3000");
'
docker build --label "financaszen.release=$VERSION" -t "$IMAGE" .
cleanup() { docker rm -f "$CANARY" >/dev/null 2>&1 || true; }
trap cleanup EXIT
docker run -d --name "$CANARY" --network icontainer-network --env-file "$ENV_FILE" "$IMAGE" >/dev/null
ready() {
  local name=$1
  for ((i=0; i<30; i++)); do
    if docker exec "$name" node -e 'fetch("http://127.0.0.1:3000/api/auth/providers",{redirect:"error"}).then(async r=>{if(!r.ok)process.exit(1);const p=await r.json();process.exit(p.credentials?0:1)}).catch(()=>process.exit(1))' >/dev/null 2>&1; then return 0; fi
    sleep 2
  done
  return 1
}
ready "$CANARY" || { echo 'Teste da nova imagem falhou; versao atual preservada.' >&2; exit 1; }
cleanup
docker stop financaszen >/dev/null
if ! docker rename financaszen "$PREVIOUS"; then
  docker start financaszen >/dev/null
  exit 1
fi
rollback() {
  docker rm -f financaszen >/dev/null 2>&1 || true
  docker rename "$PREVIOUS" financaszen
  docker start financaszen >/dev/null
  echo 'Falha na nova versao; container anterior restaurado.' >&2
}
if ! docker run -d --name financaszen --restart unless-stopped --network icontainer-network --env-file "$ENV_FILE" -p 127.0.0.1:3005:3000 "$IMAGE" >/dev/null; then
  rollback; exit 1
fi
if ! ready financaszen || ! curl -fsS --max-time 20 https://financaszen.com.br/api/health >/dev/null; then
  rollback; exit 1
fi
echo "Publicado: $IMAGE. Container anterior preservado: $PREVIOUS"
echo 'Conferir login, dashboard e dados financeiros no dominio final.'
