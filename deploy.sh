#!/usr/bin/env bash
# Bouwt de site en zet dist/ op de gh-pages-branch (GitHub Pages).
set -euo pipefail
npm run build
REMOTE=$(git remote get-url origin)
TMP=$(mktemp -d)
cp -r dist/. "$TMP/"
cd "$TMP"
git init -q -b gh-pages
git add -A
git -c user.name="${GIT_NAME:-Tik Tak Knal}" -c user.email="${GIT_EMAIL:-noreply@users.noreply.github.com}" commit -qm "Site bijwerken"
git push -f "$REMOTE" gh-pages
echo "Gepubliceerd naar gh-pages"
