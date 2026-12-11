#!/bin/sh
set -e

UPLOAD_TARGET="${UPLOAD_DIR:-/app/storage/uploads}"
mkdir -p "$UPLOAD_TARGET"

if [ "${AUTO_DB_PUSH:-true}" = "true" ] && [ -n "$DATABASE_URL" ]; then
  echo "[entrypoint] Menjalankan prisma db push..."
  npx prisma db push --skip-generate
fi

if [ "${AUTO_SEED:-true}" = "true" ] && [ -n "$DATABASE_URL" ]; then
  if [ ! -f "$UPLOAD_TARGET/.seeded" ]; then
    echo "[entrypoint] Boot pertama terdeteksi — menjalankan npm run db:seed ke $UPLOAD_TARGET..."
    npm run db:seed
    touch "$UPLOAD_TARGET/.seeded"
  else
    echo "[entrypoint] Marker $UPLOAD_TARGET/.seeded sudah ada — melewati seed ulang."
  fi
fi

echo "[entrypoint] Menjalankan SaintekRepo di port ${PORT:-3000}..."
exec npm run start
