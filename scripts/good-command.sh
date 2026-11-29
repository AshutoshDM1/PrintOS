#!/usr/bin/env bash
# set -euo pipefail

# Remove root, apps, and packages node_modules
pnpm dlx rimraf node_modules apps/*/node_modules packages/*/node_modules

# Start the server using pm2 using bun runtime in production mode 
pnpm --filter print-os-server run build

pm2 start dist/index.js \
  --name print-os-server \
  --interpreter "$(pnpm exec which bun)" \
  --cwd "$PWD"