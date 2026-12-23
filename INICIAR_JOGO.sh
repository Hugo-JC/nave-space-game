#!/usr/bin/env bash
cd "$(dirname "$0")"
command -v node >/dev/null || { echo "Instala Node.js 18+ primeiro."; exit 1; }
[ -d node_modules/socket.io ] || npm install
node server.js
