#!/bin/sh
set -eu

if ! printf '%s' "${GOOGLE_CLIENT_ID:-}" | grep -Eq '^[A-Za-z0-9._-]+$'; then
  echo "Falta GOOGLE_CLIENT_ID en el .env, o no es válido." >&2
  exit 1
fi

printf 'window.__ESOLIUPO_CONFIG__ = { googleClientId: "%s" }\n' "$GOOGLE_CLIENT_ID" > /usr/share/nginx/html/config.js
