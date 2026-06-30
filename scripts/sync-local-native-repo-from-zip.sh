#!/usr/bin/env bash
set -euo pipefail

LOCAL_REPO="${FITMACROS_LOCAL_REPO:-/Users/rkss25/myFiles/Micro SaaS/fitmacros/Local Native/fitmacros}"
BACKUP_ROOT="${FITMACROS_BACKUP_ROOT:-/Users/rkss25/myFiles/Micro SaaS/fitmacros/Backup/Repositories}"
ZIP_PATH="${1:-${FITMACROS_REPO_ZIP:-}}"

if [[ -z "$ZIP_PATH" ]]; then
  echo "Usage: $0 /path/to/fitmacros_full_repo.zip" >&2
  echo "You can also set FITMACROS_REPO_ZIP=/path/to/zip before running this script." >&2
  exit 2
fi

if [[ ! -f "$ZIP_PATH" ]]; then
  echo "Repo ZIP not found: $ZIP_PATH" >&2
  exit 2
fi

if [[ ! -d "$LOCAL_REPO" ]]; then
  echo "Local repo folder not found: $LOCAL_REPO" >&2
  exit 2
fi

if [[ ! -f "$LOCAL_REPO/package.json" ]]; then
  echo "Local repo does not look like the fitmacros repo because package.json is missing: $LOCAL_REPO" >&2
  exit 2
fi

mkdir -p "$BACKUP_ROOT"
TIMESTAMP="$(date +%Y%m%d_%H%M%S)"
BACKUP_DIR="$BACKUP_ROOT/fitmacros_backup_$TIMESTAMP"
TMP_DIR="$(mktemp -d /tmp/fitmacros_zip_sync_XXXXXX)"

cleanup() {
  rm -rf "$TMP_DIR"
}
trap cleanup EXIT

echo "Creating backup..."
rsync -a --delete \
  --exclude 'node_modules/' \
  --exclude 'functions/node_modules/' \
  --exclude 'dist/' \
  "$LOCAL_REPO"/ "$BACKUP_DIR"/

echo "Backup saved to: $BACKUP_DIR"

echo "Extracting ZIP..."
unzip -q "$ZIP_PATH" -d "$TMP_DIR"

EXTRACTED_REPO="$(find "$TMP_DIR" -maxdepth 3 -name package.json -not -path '*/functions/package.json' -print -quit | xargs dirname)"

if [[ -z "$EXTRACTED_REPO" || ! -f "$EXTRACTED_REPO/package.json" ]]; then
  echo "Could not find a repo root package.json inside the ZIP." >&2
  exit 2
fi

if [[ ! -f "$EXTRACTED_REPO/capacitor.config.json" ]]; then
  echo "Extracted repo is missing capacitor.config.json: $EXTRACTED_REPO" >&2
  exit 2
fi

if [[ ! -f "$EXTRACTED_REPO/ios/App/App/GoogleService-Info.plist" ]]; then
  echo "Extracted repo is missing ios/App/App/GoogleService-Info.plist" >&2
  exit 2
fi

if [[ ! -f "$EXTRACTED_REPO/android/app/google-services.json" ]]; then
  echo "Extracted repo is missing android/app/google-services.json" >&2
  exit 2
fi

echo "Replacing local repo from extracted ZIP..."
rm -rf "$LOCAL_REPO/node_modules" "$LOCAL_REPO/functions/node_modules" "$LOCAL_REPO/dist"
rsync -a --delete \
  --exclude '.git/' \
  --exclude 'node_modules/' \
  --exclude 'functions/node_modules/' \
  --exclude 'dist/' \
  "$EXTRACTED_REPO"/ "$LOCAL_REPO"/

cd "$LOCAL_REPO"

echo "Installing root dependencies..."
npm install

echo "Installing Firebase Functions dependencies..."
cd functions
npm install
cd ..

echo "Running validation before build..."
npm run lint
npm run lint:typography
npm run lint:typography:contrast
npm run baseline:validate

echo "Building and validating app..."
npm run build
npm run pwa:runtime
npm run mobile:validate
npm run capacitor:validate
npm run cap:sync

rm -rf dist

echo "Cleaning iOS build state..."
if command -v xcodebuild >/dev/null 2>&1 && [[ -d ios/App ]]; then
  rm -rf ~/Library/Developer/Xcode/DerivedData/App-*
  (cd ios/App && xcodebuild clean -workspace App.xcworkspace -scheme App)
else
  echo "Skipping xcodebuild clean because Xcode command line tools are unavailable."
fi

echo "Opening iOS project..."
npx cap open ios

echo "Done. Backup available at: $BACKUP_DIR"
