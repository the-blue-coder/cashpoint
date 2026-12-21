#!/bin/bash
# Run once on the server to bootstrap the environment before CI/CD takes over.
set -e

REPO_URL="git@github.com:the-blue-coder/cashpoint.git"
DEPLOY_PATH="/home/www/cashpoint"

echo "==> Setting up deployment directory..."
mkdir -p "$DEPLOY_PATH"
cd "$DEPLOY_PATH"

if [ ! -d ".git" ]; then
    git clone "$REPO_URL" .
fi

echo "==> Building and starting all services..."
docker compose --env-file ./backend/.env -f docker-compose.yml -f docker-compose.prod.yml up -d --build --wait
# migrations run inside the backend container entrypoint - no exec needed

echo "==> First deploy complete! Run infra/nginx/setup.sh next to configure nginx + SSL."
