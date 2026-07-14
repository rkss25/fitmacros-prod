#!/usr/bin/env bash
set -euo pipefail
PROJECT_ID="${1:-${FIREBASE_PROJECT_ID:-fitmacros-219b1}}"
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
FIREBASE_CLI_VERSION="${FIREBASE_CLI_VERSION:-15.23.0}"
cd "$ROOT_DIR"
for file in firebase.json firestore.rules firebase.indexes.json storage.rules functions/package.json functions/package-lock.json; do
  [[ -f "$file" ]] || { echo "Missing required Firebase file: $file" >&2; exit 2; }
done
NODE_MAJOR="$(node -p "process.versions.node.split('.')[0]" 2>/dev/null || true)"
[[ -n "$NODE_MAJOR" && "$NODE_MAJOR" -ge 22 ]] || { echo "Node 22 or newer is required." >&2; exit 2; }
if grep -R "packages\.applied-caas\|artifactory/api/npm" package-lock.json functions/package-lock.json >/dev/null 2>&1; then
  echo "A lockfile contains an internal npm registry URL." >&2; exit 2
fi
echo "Using Node $(node -v)."
npm --prefix functions ci --omit=dev --ignore-scripts --no-audit --no-fund --registry=https://registry.npmjs.org
test -f functions/node_modules/firebase-functions/package.json || { echo "firebase-functions SDK was not installed." >&2; exit 1; }
npm --prefix functions test
npx --yes "firebase-tools@$FIREBASE_CLI_VERSION" use "$PROJECT_ID"
npx --yes "firebase-tools@$FIREBASE_CLI_VERSION" deploy --only functions,firestore:rules,firestore:indexes,storage --project "$PROJECT_ID"
