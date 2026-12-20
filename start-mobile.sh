#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/mobile"
[ -f .env ] || { echo "Run ./setup-macos.sh first"; exit 1; }
npx expo start
