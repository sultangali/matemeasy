#!/usr/bin/env bash
#
# MatemEasy — deploy / redeploy. Run after every `git pull` on the VM:
#
#   bash deploy/deploy.sh
#   # or:  npm run deploy
#
# Installs deps, rebuilds the client, and (re)starts the API under pm2.
# Safe to run repeatedly.
set -euo pipefail

APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$APP_DIR"

if [ ! -f server/.env ]; then
  echo "!!  server/.env is missing. Create it first:"
  echo "!!    cp server/.env.production.example server/.env  &&  edit the secrets"
  exit 1
fi

echo "==> Installing dependencies (root + workspaces)…"
# Full install (incl. client devDeps) so Vite can build. Uses the lockfile.
npm install

echo "==> Building client (Vite → client/dist)…"
npm run build

echo "==> Starting/restarting API under pm2…"
if pm2 describe matemeasy-api >/dev/null 2>&1; then
  pm2 reload deploy/ecosystem.config.cjs --update-env
else
  pm2 start deploy/ecosystem.config.cjs
fi
pm2 save

# Note: nginx serves client/dist straight from disk, so a fresh build is picked
# up immediately — no nginx reload needed on a routine deploy. (Only reload nginx
# if you change deploy/nginx/matemeasy.online.conf.)

echo ""
echo "==> Deploy complete."
echo "    API status:  pm2 status"
echo "    API logs:    pm2 logs matemeasy-api"
