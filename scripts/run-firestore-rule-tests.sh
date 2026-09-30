#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
FIREBASE_CLI_RUNNER="$ROOT_DIR/scripts/run-firebase-cli.sh"
NODE_22_ACTIVATOR="$ROOT_DIR/scripts/activate-node-22.sh"
PROJECT_ID="${FIREBASE_PROJECT_ID:-fitmacros-219b1}"

cd "$ROOT_DIR"

# shellcheck disable=SC1090
source "$NODE_22_ACTIVATOR"
NODE_BIN="$FITMACROS_NODE_22_BIN"

VITEST_ENTRY="$ROOT_DIR/node_modules/vitest/vitest.mjs"
[[ -f "$VITEST_ENTRY" ]] || {
  echo "Vitest is not installed. Run npm ci from the repo root first." >&2
  exit 2
}

printf -v TEST_COMMAND '%q ' \
  "$NODE_BIN" \
  "$VITEST_ENTRY" \
  run \
  tests/firestore \
  --environment \
  node

# The standalone Firebase CLI embeds its own Node runtime. Passing the
# repository's absolute Node 22 binary prevents emulators:exec from launching
# ESM-based Vitest under that embedded runtime.
"$FIREBASE_CLI_RUNNER" emulators:exec \
  --project "$PROJECT_ID" \
  --only firestore \
  "$TEST_COMMAND"
