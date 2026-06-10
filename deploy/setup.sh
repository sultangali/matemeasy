#!/usr/bin/env bash
#
# MatemEasy — one-time server setup (Ubuntu).
# Run as a normal user (it calls sudo where needed):
#
#   bash deploy/setup.sh
#
# What it does:
#   1. Installs Node 20, pm2, nginx, certbot (idempotent).
#   2. Installs the nginx site config (with the real repo path).
#   3. Obtains a Let's Encrypt certificate for the domain.
#   4. Hands off to deploy.sh to build + start the app.
#
# Prerequisites you handle yourself:
#   - DNS A record for matemeasy.online → this server's IP (already done).
#   - MongoDB installed and running on 127.0.0.1:27017.
#   - server/.env created from server/.env.production.example with real secrets.
set -euo pipefail

DOMAIN="matemeasy.online"
EMAIL="sultangali.zhumagaliyev@gmail.com"   # used by Let's Encrypt for expiry notices
# Set INCLUDE_WWW=1 only if you also created a DNS record for www.matemeasy.online
INCLUDE_WWW="${INCLUDE_WWW:-0}"

# Resolve the repo root (this script lives in <repo>/deploy/).
APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
echo "==> Repo: $APP_DIR"

# --- 1. System packages -----------------------------------------------------
echo "==> Installing system packages…"
sudo apt-get update -y

# Node 20 from NodeSource if node is missing or older than 20.
if ! command -v node >/dev/null 2>&1 || [ "$(node -v | cut -d. -f1 | tr -d v)" -lt 20 ]; then
  echo "==> Installing Node.js 20…"
  curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
  sudo apt-get install -y nodejs
fi
echo "    node $(node -v), npm $(npm -v)"

# Build tools for native deps (argon2, sharp) just in case prebuilds are missing.
sudo apt-get install -y build-essential python3 nginx certbot python3-certbot-nginx

# pm2 (global).
if ! command -v pm2 >/dev/null 2>&1; then
  echo "==> Installing pm2…"
  sudo npm install -g pm2
fi

# --- 2. nginx site config ---------------------------------------------------
echo "==> Installing nginx config for $DOMAIN…"
SITE_SRC="$APP_DIR/deploy/nginx/matemeasy.online.conf"
SITE_DST="/etc/nginx/sites-available/matemeasy.online.conf"

# Substitute the repo path into the config.
sudo sed "s#__APP_DIR__#$APP_DIR#g" "$SITE_SRC" | sudo tee "$SITE_DST" >/dev/null
sudo ln -sf "$SITE_DST" /etc/nginx/sites-enabled/matemeasy.online.conf
sudo rm -f /etc/nginx/sites-enabled/default

sudo nginx -t
sudo systemctl reload nginx

# --- 3. TLS certificate -----------------------------------------------------
echo "==> Obtaining TLS certificate via certbot…"
CERT_DOMAINS=(-d "$DOMAIN")
if [ "$INCLUDE_WWW" = "1" ]; then
  CERT_DOMAINS+=(-d "www.$DOMAIN")
fi
sudo certbot --nginx "${CERT_DOMAINS[@]}" \
  --non-interactive --agree-tos -m "$EMAIL" --redirect
# certbot installs a systemd timer for auto-renewal automatically.

# --- 4. Build + start the app ----------------------------------------------
if [ ! -f "$APP_DIR/server/.env" ]; then
  echo ""
  echo "!!  server/.env not found."
  echo "!!  Create it before starting the app:"
  echo "!!    cp server/.env.production.example server/.env  &&  edit the secrets"
  echo "!!  Then run:  bash deploy/deploy.sh"
  exit 0
fi

echo "==> Building and starting the app…"
bash "$APP_DIR/deploy/deploy.sh"

# Make pm2 resurrect the app on reboot.
echo "==> Enabling pm2 on boot…"
sudo env PATH="$PATH:$(dirname "$(command -v node)")" \
  pm2 startup systemd -u "$USER" --hp "$HOME" >/dev/null || true
pm2 save

echo ""
echo "==> Done. https://$DOMAIN should be live."
