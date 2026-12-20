#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")" && pwd)"
command -v node >/dev/null || { echo "Install Node.js 20+ first: https://nodejs.org"; exit 1; }
command -v npm >/dev/null || { echo "npm is required"; exit 1; }
command -v docker >/dev/null || { echo "Install Docker Desktop first: https://www.docker.com/products/docker-desktop/"; exit 1; }
cd "$ROOT"
if [ ! -f backend/.env ]; then
  cp backend/.env.example backend/.env
  SECRET="$(node -e "console.log(require('crypto').randomBytes(48).toString('hex'))")"
  if [[ "$OSTYPE" == darwin* ]]; then
    sed -i '' "s/replace_with_a_long_random_secret_at_least_32_characters/$SECRET/" backend/.env
  else
    sed -i "s/replace_with_a_long_random_secret_at_least_32_characters/$SECRET/" backend/.env
  fi
fi
if [ ! -f mobile/.env ]; then cp mobile/.env.example mobile/.env; fi
docker compose up -d mongodb
(cd backend && npm install)
(cd mobile && npm install)
echo "
Setup complete. Open two terminals and follow README.md."
