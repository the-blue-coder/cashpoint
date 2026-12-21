#!/bin/bash
set -e

DEPLOY_PATH="/home/www/cashpoint"
COMPOSE="docker compose --env-file ./backend/.env -f docker-compose.yml -f docker-compose.prod.yml"

echo "==> Pulling latest code..."
cd "$DEPLOY_PATH"
git fetch origin main
git reset --hard origin/main

echo "==> Building new images (current containers keep serving - no downtime)..."
$COMPOSE build --pull

echo "==> Starting data services..."
if ! $COMPOSE up -d --wait postgres redis; then
  echo "==> Data services failed. Postgres logs:"
  $COMPOSE logs --tail=50 postgres
  exit 1
fi

echo "==> Recreating only the services whose image changed..."
$COMPOSE up -d --wait --remove-orphans
# migrations run inside the backend container entrypoint - no exec needed

echo "==> Done!"
