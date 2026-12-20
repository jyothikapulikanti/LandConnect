#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/backend"
[ -f .env ] || { echo "Run ./setup-macos.sh first"; exit 1; }
npm run dev
