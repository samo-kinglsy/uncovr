#!/bin/bash
set -e
cd "$(dirname "$0")"
if ! command -v npm >/dev/null 2>&1 && [ -s "$HOME/.nvm/nvm.sh" ]; then
  . "$HOME/.nvm/nvm.sh"
fi
if ! command -v npm >/dev/null 2>&1 || ! node -e 'const [major,minor]=process.versions.node.split(".").map(Number); process.exit(Number(!((major===22&&minor>=13)||(major===24&&minor>=3)||major>=26)))'; then
  echo "Use Node.js 24.3 or newer in the Node 24 series to run this version of Expo."
  exit 1
fi
if [ ! -x node_modules/.bin/expo ] || [ package-lock.json -nt node_modules/.package-lock.json ]; then
  npm ci --no-audit --no-fund
fi
if ! ./node_modules/.bin/expo whoami; then
  ./node_modules/.bin/expo login
fi
echo "Connect your iPhone and Mac to the same Wi-Fi. Sign into Expo Go with the same Expo account."
exec npm run pilot
