#!/usr/bin/env bash
set -euo pipefail

PROJECT_ID="${1:-${FIREBASE_PROJECT_ID:-fitmacros-219b1}}"
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
FIREBASE_CLI_RUNNER="$ROOT_DIR/scripts/run-firebase-cli.sh"
NODE_22_ACTIVATOR="$ROOT_DIR/scripts/activate-node-22.sh"

cd "$ROOT_DIR"

for file in firebase.json firestore.rules firebase.indexes.json storage.rules functions/package.json functions/package-lock.json package-lock.json scripts/run-firestore-rule-tests.sh scripts/verify-firebase-backend.sh scripts/validate-firebase-runtime-config.mjs; do
  [[ -f "$file" ]] || { echo "Missing required Firebase file: $file" >&2; exit 2; }
done

# shellcheck disable=SC1090
source "$NODE_22_ACTIVATOR"

# Fail closed on absent, empty, placeholder, malformed, or incomplete non-secret
# Functions configuration. Do not print values or read Secret Manager contents.
node "$ROOT_DIR/scripts/validate-firebase-runtime-config.mjs" --file "$ROOT_DIR/functions/.env"

if grep -R "packages\.applied-caas\|artifactory/api/npm" package-lock.json functions/package-lock.json >/dev/null 2>&1; then
  echo "A lockfile contains an internal npm registry URL." >&2
  exit 2
fi

echo "Using Node $(node -v)."
echo "Installing root dependencies from package-lock.json for Firestore emulator validation..."
npm ci --ignore-scripts --no-audit --no-fund --registry=https://registry.npmjs.org

echo "Running Firestore rules tests before any Firebase deployment..."
FIREBASE_PROJECT_ID="$PROJECT_ID" npm run test:rules

echo "Installing Firebase Functions dependencies from functions/package-lock.json..."
npm --prefix functions ci --omit=dev --ignore-scripts --no-audit --no-fund --registry=https://registry.npmjs.org

test -f functions/node_modules/firebase-functions/package.json || { echo "firebase-functions SDK was not installed." >&2; exit 1; }

echo "Running Firebase Functions tests..."
npm --prefix functions test

echo "Selecting Firebase project: ${PROJECT_ID}"
"$FIREBASE_CLI_RUNNER" use "$PROJECT_ID"

echo "Deploying Functions, Firestore rules, Firestore indexes, and Storage rules together..."
"$FIREBASE_CLI_RUNNER" deploy --only functions,firestore:rules,firestore:indexes,storage --project "$PROJECT_ID"

if [[ "${FITMACROS_SKIP_FIREBASE_VERIFY:-}" == "1" ]]; then
  echo "Skipping post-deploy backend verification because FITMACROS_SKIP_FIREBASE_VERIFY=1."
else
  bash scripts/verify-firebase-backend.sh "$PROJECT_ID"
fi

echo "Full Firebase deploy complete."
