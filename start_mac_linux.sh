#!/bin/sh
set -eu
cd "$(dirname "$0")"
command -v node >/dev/null || { echo 'Install Node.js LTS first.'; exit 1; }
[ -d node_modules ] || npm install
npm run dev
