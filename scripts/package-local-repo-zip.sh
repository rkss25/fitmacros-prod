#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(pwd)"
PACKAGE_JSON="$ROOT_DIR/package.json"
TIMESTAMP="$(date +%Y%m%d_%H%M%S)"
OUTPUT_DIR="${FITMACROS_REPO_ZIP_OUTPUT_DIR:-$ROOT_DIR/..}"
OUTPUT_NAME="${FITMACROS_REPO_ZIP_NAME:-fitmacros_local_repo_$TIMESTAMP.zip}"
OUTPUT_PATH="$OUTPUT_DIR/$OUTPUT_NAME"

fail() {
  echo "Error: $*" >&2
  exit 2
}

command -v zip >/dev/null 2>&1 || fail "zip command is required but was not found."
[[ -f "$PACKAGE_JSON" ]] || fail "package.json is missing. Run this from the fitmacros repo root."
[[ -f "$ROOT_DIR/capacitor.config.json" ]] || fail "capacitor.config.json is missing. Run this from the fitmacros repo root."
[[ -d "$ROOT_DIR/src" ]] || fail "src/ is missing. Run this from the fitmacros repo root."
[[ -d "$ROOT_DIR/docs/dev-rule" ]] || fail "docs/dev-rule/ is missing. Run this from the fitmacros repo root."

REPO_NAME="$(node -e "const fs=require('fs'); const pkg=JSON.parse(fs.readFileSync('package.json','utf8')); process.stdout.write(String(pkg.name || ''));")"
[[ "$REPO_NAME" == "fitmacros" ]] || fail "package.json name is '$REPO_NAME', expected 'fitmacros'. Run this from the fitmacros repo root."

mkdir -p "$OUTPUT_DIR"
rm -f "$OUTPUT_PATH"

# Run from the repo root and zip only the current repo tree. The output defaults to the parent folder,
# so local backup folders outside this repo are never traversed or packaged.
zip -qr "$OUTPUT_PATH" . \
  -x './node_modules' './node_modules/*' \
  -x './functions/node_modules' './functions/node_modules/*' \
  -x './dist' './dist/*' \
  -x './coverage' './coverage/*' \
  -x './.vite' './.vite/*' \
  -x './.expo' './.expo/*' \
  -x './.metro-cache' './.metro-cache/*' \
  -x './.DS_Store' './*/.DS_Store' './*/*/.DS_Store' \
  -x './android/app/build' './android/app/build/*' \
  -x './android/.gradle' './android/.gradle/*' \
  -x './android/build' './android/build/*' \
  -x './android/local.properties' './android/.idea/workspace.xml' \
  -x './ios/App/Pods' './ios/App/Pods/*' \
  -x './ios/App/App.xcodeproj/xcuserdata' './ios/App/App.xcodeproj/xcuserdata/*' \
  -x './ios/App/App.xcodeproj/project.xcworkspace/xcuserdata' './ios/App/App.xcodeproj/project.xcworkspace/xcuserdata/*' \
  -x './ios/App/CapApp-SPM/.swiftpm/xcode/xcuserdata' './ios/App/CapApp-SPM/.swiftpm/xcode/xcuserdata/*' \
  -x './firebase-debug.log' './firestore-debug.log' './ui-debug.log'

[[ -f "$OUTPUT_PATH" ]] || fail "ZIP creation failed: $OUTPUT_PATH"

echo "Created fitmacros repo ZIP: $OUTPUT_PATH"
