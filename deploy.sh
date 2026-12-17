#!/usr/bin/env bash
set -euo pipefail
umask 077

cd "$(dirname "$0")"

fail() {
  echo "Error: $*" >&2
  exit 1
}

[ $# -eq 1 ] || fail "indica la versión. Ejemplo: ./deploy.sh 1.2.0"

VERSION="${1#v}"
[[ "$VERSION" =~ ^[0-9]+\.[0-9]+\.[0-9]+(-[0-9A-Za-z.-]+)?$ ]] || fail "«$1» no es una versión válida. Ejemplo: 1.2.0"
[ -f .env ] || fail "no existe el archivo .env. Créalo a partir de .env.example."

env_value() {
  sed -n "s/^$1=//p" .env | tail -n 1 | sed -e 's/^"\(.*\)"$/\1/' -e "s/^'\(.*\)'$/\1/"
}

PREVIOUS="$(env_value APP_VERSION)"
DB_CONTAINER="$(env_value DB_CONTAINER)"
DB_ADMIN_USER="$(env_value DB_ADMIN_USER)"
DB_ADMIN_USER="${DB_ADMIN_USER:-postgres}"
DB_NAME="$(env_value DB_NAME)"
if [ -z "$DB_NAME" ]; then
  DB_NAME="$(env_value DATABASE_URL | sed -n 's#^[a-z]*://[^/]*/\([^?]*\).*#\1#p')"
fi
[ -n "$DB_NAME" ] || fail "no se ha podido leer el nombre de la base de datos de DATABASE_URL. Indícalo en DB_NAME."
BACKUP_DIR="$(env_value BACKUP_DIR)"
BACKUP_DIR="${BACKUP_DIR:-backups}"

export APP_VERSION="$VERSION"
COMPOSE=(docker compose -f docker-compose.prod.yml)

echo "==> Descargando la versión $VERSION"
"${COMPOSE[@]}" pull --policy missing || fail "no se han podido descargar las imágenes de la versión $VERSION. ¿Existe esa release?"

echo "==> Copia de seguridad de la base de datos"
mkdir -p "$BACKUP_DIR"
chmod 700 "$BACKUP_DIR"
BACKUP="$BACKUP_DIR/antes-de-$VERSION-$(date +%Y%m%d-%H%M%S).dump"
if [ -n "$DB_CONTAINER" ]; then
  DUMP=(docker exec "$DB_CONTAINER" pg_dump -U "$DB_ADMIN_USER" -Fc "$DB_NAME")
else
  command -v pg_dump > /dev/null || fail "no se encuentra pg_dump. Instala el cliente de PostgreSQL o indica DB_CONTAINER en el .env."
  DUMP=(sudo -u "$DB_ADMIN_USER" pg_dump -Fc "$DB_NAME")
fi
if ! (cd / && "${DUMP[@]}") > "$BACKUP"; then
  rm -f "$BACKUP"
  fail "no se ha podido copiar la base de datos. No se ha cambiado nada."
fi
chmod 600 "$BACKUP"
echo "    $BACKUP"

echo "==> Arrancando la versión $VERSION"
if ! "${COMPOSE[@]}" up -d --wait --remove-orphans; then
  "${COMPOSE[@]}" logs --tail 50 api >&2 || true
  echo >&2
  echo "La versión $VERSION no ha arrancado bien." >&2
  if [ -n "$PREVIOUS" ] && [ "$PREVIOUS" != "$VERSION" ]; then
    echo "Para volver a la anterior: ./deploy.sh $PREVIOUS" >&2
    echo "Si la nueva cambió la base de datos, restaura antes la copia $BACKUP." >&2
  fi
  exit 1
fi

RUNNING="$("${COMPOSE[@]}" exec -T api wget -qO- http://127.0.0.1:4000/api/health || true)"
case "$RUNNING" in
  *"\"version\":\"$VERSION\""*) ;;
  *) fail "la API responde, pero no con la versión $VERSION: $RUNNING" ;;
esac

if grep -q '^APP_VERSION=' .env; then
  sed "s/^APP_VERSION=.*/APP_VERSION=$VERSION/" .env > .env.tmp
else
  { cat .env; printf '\nAPP_VERSION=%s\n' "$VERSION"; } > .env.tmp
fi
cat .env.tmp > .env
rm -f .env.tmp

docker image prune -f > /dev/null

if [ -n "$PREVIOUS" ] && [ "$PREVIOUS" != "$VERSION" ]; then
  echo "==> Versión $VERSION desplegada (antes: $PREVIOUS)"
else
  echo "==> Versión $VERSION desplegada"
fi
