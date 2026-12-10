#!/bin/sh
set -e

chown -R node:node /app/storage

echo "Aplicando migraciones (prisma migrate deploy)..."
su-exec node node_modules/.bin/prisma migrate deploy

exec su-exec node "$@"
