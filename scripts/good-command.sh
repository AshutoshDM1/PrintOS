#!/usr/bin/env bash
# set -euo pipefail

# Remove root, apps, and packages node_modules
pnpm dlx rimraf node_modules apps/*/node_modules packages/*/node_modules

# Start the server using pm2 using bun runtime in production mode 
pnpm --filter @opnix/server run build:prod
pm2 start dist/index.js --name opnix-server --interpreter ~/.bun/bin/bun --cwd 