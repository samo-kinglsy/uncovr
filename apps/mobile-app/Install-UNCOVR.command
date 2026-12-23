#!/bin/bash
# Build only the committed mobile app, with separate signing and no local .env.
set -eo pipefail
cd "$(dirname "$0")"
if [ "$(uname -s)" != Darwin ] || ! xcodebuild -version >/dev/null 2>&1; then
  echo "Open Xcode on your Mac and finish setup. Select Xcode in Settings > Locations > Command Line Tools."
  exit 1
fi
if ! command -v npm >/dev/null 2>&1 && [ -s "$HOME/.nvm/nvm.sh" ]; then
  . "$HOME/.nvm/nvm.sh"
fi
if ! command -v npm >/dev/null 2>&1 || ! node -e 'const [major,minor]=process.versions.node.split(".").map(Number); process.exit(Number(!((major===22&&minor>=13)||(major===24&&minor>=3)||major>=26)))'; then
  echo "Install Node.js 24 LTS (24.3 or newer)."
  exit 1
fi
if ! security find-identity -v -p codesigning | grep -E 'Apple Development:|iPhone Developer:' >/dev/null; then
  echo "In Xcode, sign in under Settings > Accounts. Select your Personal Team, then Manage Certificates > + > Apple Development. Run this launcher again."
  exit 1
fi
echo "Connect and unlock your iPhone. Choose the physical iPhone when prompted."
echo "Preparing UNCOVR $(git rev-parse --short HEAD) for a personal installation."
work=$(mktemp -d "${TMPDIR:-/tmp}/uncovr-install.XXXXXXXX")
trap 'rm -rf -- "$work"' EXIT
git archive HEAD -- . | tar -xf - -C "$work"
cd "$work"
touch .uncovr-iphone-export
node scripts/prepare-iphone.cjs
npm ci --prefer-offline --no-audit --no-fund
./node_modules/.bin/expo run:ios --device --configuration Release --no-bundler
echo "Open UNCOVR from the Home Screen. Repeat this install in seven days without deleting the app."
