#!/usr/bin/env bash
set -euo pipefail

PROJECT_ID="${1:-${FIREBASE_PROJECT_ID:-fitmacros-219b1}}"
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
FIREBASE_CLI_RUNNER="$ROOT_DIR/scripts/run-firebase-cli.sh"
NODE_22_ACTIVATOR="$ROOT_DIR/scripts/activate-node-22.sh"

cd "$ROOT_DIR"

for file in package.json package-lock.json firebase.json firestore.rules firebase.indexes.json scripts/run-firestore-rule-tests.sh; do
  [[ -f "$file" ]] || { echo "Missing required Firestore deployment file: $file" >&2; exit 2; }
done

# shellcheck disable=SC1090
source "$NODE_22_ACTIVATOR"

if grep -R "packages\.applied-caas\|artifactory/api/npm" package-lock.json >/dev/null 2>&1; then
  echo "The root lockfile contains an internal npm registry URL." >&2
  exit 2
fi

printf 'Using Node %s.\n' "$(node -v)"
echo "Installing root dependencies from package-lock.json for Firestore emulator validation..."
npm ci --ignore-scripts --no-audit --no-fund --registry=https://registry.npmjs.org

printf 'Running Firestore rules tests against project %s...\n' "$PROJECT_ID"
FIREBASE_PROJECT_ID="$PROJECT_ID" npm run test:rules

printf 'Selecting Firebase project: %s\n' "$PROJECT_ID"
"$FIREBASE_CLI_RUNNER" use "$PROJECT_ID"

printf 'Deploying Firestore rules and indexes only to %s...\n' "$PROJECT_ID"
"$FIREBASE_CLI_RUNNER" deploy --only firestore:rules,firestore:indexes --project "$PROJECT_ID"

echo "Firestore deploy complete. Firebase Functions were not deployed or modified."
