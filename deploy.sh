#!/bin/sh
# Builds LiftLog and publishes dist/ to the gh-pages branch (GitHub Pages).
set -e
cd "$(dirname "$0")"
REMOTE=$(git remote get-url origin)
npm run build
TMP=$(mktemp -d)
cp -R dist/. "$TMP"
touch "$TMP/.nojekyll"
cd "$TMP"
git init -q -b gh-pages
git add -A
git commit -q -m "Deploy LiftLog"
git push -q -f "$REMOTE" gh-pages
rm -rf "$TMP"
echo "Deployed."
