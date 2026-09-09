#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(pwd)"
TIMESTAMP="$(date +%Y%m%d_%H%M%S)"
OUTPUT_DIR="${FITMACROS_REPO_ZIP_OUTPUT_DIR:-$ROOT_DIR/..}"
OUTPUT_NAME="${FITMACROS_REPO_ZIP_NAME:-fitmacros_local_repo_$TIMESTAMP.zip}"
OUTPUT_PATH="$OUTPUT_DIR/$OUTPUT_NAME"

fail() {
  echo "Error: $*" >&2
  exit 2
}

command -v zip >/dev/null 2>&1 || fail "zip command is required but was not found."
[[ -f "$ROOT_DIR/package.json" ]] || fail "package.json is missing. Run this from the fitmacros repo root."
[[ -f "$ROOT_DIR/app.config.ts" ]] || fail "app.config.ts is missing. Expo/CNG config must be present."
[[ -f "$ROOT_DIR/eas.json" ]] || fail "eas.json is missing. Expo release config must be present."
[[ -d "$ROOT_DIR/src" ]] || fail "src/ is missing. Run this from the fitmacros repo root."
[[ -d "$ROOT_DIR/docs/dev-rule" ]] || fail "docs/dev-rule/ is missing. Run this from the fitmacros repo root."

REPO_NAME="$(node -e "const fs=require('fs'); const pkg=JSON.parse(fs.readFileSync('package.json','utf8')); process.stdout.write(String(pkg.name || ''));")"
[[ "$REPO_NAME" == "fitmacros" ]] || fail "package.json name is '$REPO_NAME', expected 'fitmacros'."

mkdir -p "$OUTPUT_DIR"
rm -f "$OUTPUT_PATH"

# Full source-of-truth handoff for Expo/CNG. Generated native roots are never source.
# Repo-owned env/config/docs are intentionally preserved. .git is preserved when present.
zip -qr "$OUTPUT_PATH" . \
  -x './node_modules' './node_modules/*' \
  -x './functions/node_modules' './functions/node_modules/*' \
  -x './dist' './dist/*' \
  -x './coverage' './coverage/*' \
  -x './.vite' './.vite/*' \
  -x './.expo' './.expo/*' \
  -x './.metro-cache' './.metro-cache/*' \
  -x './.firebase' './.firebase/*' \
  -x './ios' './ios/*' \
  -x './android' './android/*' \
  -x './.DS_Store' './*/.DS_Store' './*/*/.DS_Store' \
  -x './firebase-debug.log' './firestore-debug.log' './ui-debug.log' \
  -x "./$OUTPUT_NAME"

[[ -f "$OUTPUT_PATH" ]] || fail "ZIP creation failed: $OUTPUT_PATH"

echo "Created fitmacros Expo/CNG repo ZIP: $OUTPUT_PATH"
