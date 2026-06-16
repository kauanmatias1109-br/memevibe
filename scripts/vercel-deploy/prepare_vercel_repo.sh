#!/usr/bin/env bash
# Prepare a Vercel deploy package by copying necessary files to ./vercel-deploy
# Excludes: .git, node_modules, .env*, .vscode, dist, STORAGE, .github

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
DEST="$ROOT_DIR/vercel-deploy"

if [ -d "$DEST" ]; then
  echo "Cleaning existing vercel-deploy folder..."
  rm -rf "$DEST"
fi

mkdir -p "$DEST"

EXCLUDE=(".git" "node_modules" ".env" ".env.local" "dist" ".vscode" ".github" "storage" ".secrets")

rsync -av --exclude-from=- "$ROOT_DIR/" "$DEST/" <<EOF
$(printf "%s\n" "${EXCLUDE[@]}")
scripts/
vercel-deploy/
EOF

# create .gitignore in dest
cat > "$DEST/.gitignore" <<GITIGNORE
node_modules/
.env
.env.local
.env.*
dist/
.vscode/
.github/
storage/
GITIGNORE

echo "vercel-deploy folder prepared at: $DEST"
echo "Review the folder before creating a GitHub repo and pushing."