#!/usr/bin/env bash
set -euo pipefail

LOCAL_REPO="${FITMACROS_LOCAL_REPO:-$HOME/myFiles/Micro SaaS/fitmacros/Local Native/fitmacros}"
BACKUP_ROOT="${FITMACROS_BACKUP_ROOT:-$HOME/myFiles/Micro SaaS/fitmacros/Backup/Repositories}"
ZIP_PATH="${1:-${FITMACROS_REPO_ZIP:-}}"
OPEN_PLATFORM="${FITMACROS_OPEN_PLATFORM:-ios}"

require_root_node_and_resolve_functions_node() {
  local root_major=""
  local candidate=""

  if ! command -v node >/dev/null 2>&1; then
    echo "Node.js is required for the root app dependency and Capacitor workflow." >&2
    exit 2
  fi

  root_major="$(node -p "process.versions.node.split('.')[0]" 2>/dev/null || true)"
  if [[ -z "$root_major" || "$root_major" -lt 22 ]]; then
    echo "The root app requires Node 22 or newer because Capacitor CLI 8 requires Node >=22." >&2
    echo "Open a fresh Terminal session using your normal Node 24 installation, then rerun this command." >&2
    exit 2
  fi

  if command -v brew >/dev/null 2>&1; then
    candidate="$(brew --prefix node@20 2>/dev/null || true)/bin"
    if [[ -x "$candidate/node" ]] && [[ "$($candidate/node -p "process.versions.node.split('.')[0]" 2>/dev/null || true)" == "20" ]]; then
      FUNCTIONS_NODE_BIN="$candidate"
    fi
  fi

  if [[ -z "${FUNCTIONS_NODE_BIN:-}" ]]; then
    export NVM_DIR="${NVM_DIR:-$HOME/.nvm}"
    if [[ -s "$NVM_DIR/nvm.sh" ]]; then
      # shellcheck disable=SC1090
      source "$NVM_DIR/nvm.sh"
      nvm install 20 >/dev/null
      candidate="$(dirname "$(nvm which 20)")"
      if [[ -x "$candidate/node" ]]; then
        FUNCTIONS_NODE_BIN="$candidate"
      fi
    fi
  fi

  if [[ -z "${FUNCTIONS_NODE_BIN:-}" ]]; then
    echo "Firebase Functions requires Node 20, but a Node 20 installation was not found." >&2
    echo "Install it once with: brew install node@20" >&2
    echo "Then open a fresh Terminal window and rerun this same sync command." >&2
    exit 2
  fi

  echo "Using root Node $(node -v) for the app, Capacitor, build, and validation commands."
  echo "Using Functions Node $($FUNCTIONS_NODE_BIN/node -v) only inside functions/."
}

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

require_root_node_and_resolve_functions_node

mkdir -p "$BACKUP_ROOT"
TIMESTAMP="$(date +%Y%m%d_%H%M%S)"
BACKUP_DIR="$BACKUP_ROOT/fitmacros_backup_$TIMESTAMP"
TMP_DIR="$(mktemp -d /tmp/fitmacros_zip_sync_XXXXXX)"

cleanup() {
  rm -rf "$TMP_DIR"
}
trap cleanup EXIT

find_ios_project_argument() {
  if [[ -d "ios/App/App.xcworkspace" ]]; then
    echo "-workspace App.xcworkspace"
    return 0
  fi

  if [[ -d "ios/App/App.xcodeproj" ]]; then
    echo "-project App.xcodeproj"
    return 0
  fi

  return 1
}

clean_ios_build_state() {
  if ! command -v xcodebuild >/dev/null 2>&1; then
    echo "Skipping iOS clean because Xcode command line tools are unavailable."
    return 0
  fi

  if [[ ! -d ios/App ]]; then
    echo "Skipping iOS clean because ios/App is missing."
    return 0
  fi

  local project_arg
  if ! project_arg="$(find_ios_project_argument)"; then
    echo "Skipping iOS clean because no App.xcworkspace or App.xcodeproj was found under ios/App."
    return 0
  fi

  echo "Cleaning iOS build state using: xcodebuild clean $project_arg -scheme App"

  # Keep DerivedData cleanup non-fatal. Xcode, Swift Package Manager, or a running simulator can hold files open
  # briefly and make rm report "Directory not empty" even after native validation and Capacitor sync passed.
  rm -rf "$HOME"/Library/Developer/Xcode/DerivedData/App-* 2>/dev/null || echo "Warning: iOS DerivedData cleanup did not finish. Close Xcode/simulators and clean manually if stale iOS logs continue."

  # Keep xcodebuild cleanup non-fatal. Native sync/build already passed, and Xcode project layouts can vary by local machine.
  (cd ios/App && xcodebuild clean $project_arg -scheme App) || echo "Warning: iOS clean did not finish, but repo sync and Capacitor sync completed. Open Xcode and clean manually if needed."
}

open_native_project() {
  case "$OPEN_PLATFORM" in
    ios)
      echo "Opening iOS project..."
      npx cap open ios || echo "Warning: Could not open iOS project automatically. Run: npx cap open ios"
      ;;
    android)
      echo "Opening Android project..."
      npx cap open android || echo "Warning: Could not open Android project automatically. Run: npx cap open android"
      ;;
    both)
      echo "Opening iOS project..."
      npx cap open ios || echo "Warning: Could not open iOS project automatically. Run: npx cap open ios"
      echo "Opening Android project..."
      npx cap open android || echo "Warning: Could not open Android project automatically. Run: npx cap open android"
      ;;
    none)
      echo "Skipping native IDE open because FITMACROS_OPEN_PLATFORM=none."
      ;;
    *)
      echo "Unknown FITMACROS_OPEN_PLATFORM value: $OPEN_PLATFORM" >&2
      echo "Use one of: ios, android, both, none" >&2
      exit 2
      ;;
  esac
}

echo "Creating backup..."
rsync -a --delete \
  --exclude 'node_modules/' \
  --exclude 'functions/node_modules/' \
  --exclude 'dist/' \
  "$LOCAL_REPO"/ "$BACKUP_DIR"/

echo "Backup saved to: $BACKUP_DIR"

echo "Extracting ZIP..."
unzip -q "$ZIP_PATH" -d "$TMP_DIR"

EXTRACTED_PACKAGE_JSON="$(find "$TMP_DIR" -maxdepth 3 -name package.json -not -path '*/functions/package.json' -print -quit)"
if [[ -z "$EXTRACTED_PACKAGE_JSON" ]]; then
  echo "Could not find a repo root package.json inside the ZIP." >&2
  exit 2
fi

EXTRACTED_REPO="$(dirname "$EXTRACTED_PACKAGE_JSON")"

if [[ ! -f "$EXTRACTED_REPO/package.json" ]]; then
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

if [[ ! -f "$EXTRACTED_REPO/scripts/restore-local-native-repo-backup.sh" ]]; then
  echo "Extracted repo is missing scripts/restore-local-native-repo-backup.sh" >&2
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

echo "Installing Firebase Functions production dependencies for deploy/source discovery..."
cd functions
env PATH="$FUNCTIONS_NODE_BIN:$PATH" npm install --omit=dev --ignore-scripts --no-audit --no-fund --registry=https://registry.npmjs.org
test -f node_modules/firebase-functions/package.json && echo "firebase-functions SDK found"
cd ..

echo "Running validation before build..."
npm run lint
npm run lint:typography
npm run lint:typography:contrast
npm run button:validate
npm run baseline:validate
npm run native:phase01:validate
npm run native:phase2:validate
npm run native:phase3:validate
npm run native:phase4:validate
npm run native:phase5:validate
npm run native:validate

echo "Building and validating app..."
npm run build
npm run pwa:runtime
npm run pwa:validate
npm run mobile:validate
npm run capacitor:validate
npm run native:validate
npm run cap:sync

rm -rf dist

npm run baseline:validate
npm run native:phase01:validate
npm run native:phase2:validate
npm run native:phase3:validate
npm run native:phase4:validate
npm run native:phase5:validate
npm run native:validate

clean_ios_build_state
open_native_project

echo "Done. Backup available at: $BACKUP_DIR"
echo ""
echo "Repo synced to: $LOCAL_REPO"
echo ""
echo "The sync helper runs in a child shell, so it cannot leave your current Terminal session inside the repo after it exits."
echo "Run this next command before any follow-up npm, Firebase, Git, or native commands:"
echo "cd \"$LOCAL_REPO\""
echo ""
echo "Useful next commands after changing into the repo:"
echo "npm run native:phase5:validate"
echo "npm run native:validate"
echo "npx cap open ios"
echo "npx cap open android"
echo "bash scripts/restore-local-native-repo-backup.sh \"$BACKUP_DIR\""
