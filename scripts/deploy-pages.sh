#!/usr/bin/env bash
# Builds the site for https://1onmyraft.github.io/tritrinity-prototype/ and
# pushes it to the gh-pages branch. GitHub Pages serves that branch.
set -euo pipefail
cd "$(dirname "$0")/.."

npm run build:pages
touch dist/.nojekyll # Pages would otherwise hide the _astro/ folder

remote=$(git remote get-url origin)
cd dist
rm -rf .git
git init -q -b gh-pages
git add -A
git commit -qm "Deploy $(git -C .. rev-parse --short HEAD)"
git push -qf "$remote" gh-pages
rm -rf .git
echo "Deployed. Live in a minute at https://1onmyraft.github.io/tritrinity-prototype/"
