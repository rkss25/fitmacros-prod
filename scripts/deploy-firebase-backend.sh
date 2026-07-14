#!/usr/bin/env bash
set -euo pipefail

PROJECT_ID="${1:-${FIREBASE_PROJECT_ID:-fitmacros-219b1}}"

resolve_functions_node_bin() {
  local candidate=""

  if command -v brew >/dev/null 2>&1; then
    candidate="$(brew --prefix node@20 2>/dev/null || true)/bin"
    if [[ -x "$candidate/node" ]] && [[ "$($candidate/node -p "process.versions.node.split('.')[0]" 2>/dev/null || true)" == "20" ]]; then
      echo "$candidate"
      return 0
    fi
  fi

  export NVM_DIR="${NVM_DIR:-$HOME/.nvm}"
  if [[ -s "$NVM_DIR/nvm.sh" ]]; then
    # shellcheck disable=SC1090
    source "$NVM_DIR/nvm.sh"
    if nvm install 20 >/dev/null 2>&1; then
      candidate="$(dirname "$(nvm which 20)")"
      if [[ -x "$candidate/node" ]]; then
        echo "$candidate"
        return 0
      fi
    fi
  fi

  if command -v node >/dev/null 2>&1; then
    dirname "$(command -v node)"
    return 0
  fi

  return 1
}

if [[ ! -f firebase.json || ! -f firestore.rules || ! -f firebase.indexes.json || ! -f functions/package.json || ! -f functions/index.js ]]; then
  echo "Run this script from the fitmacros repo root. Required Firebase files are missing." >&2
  exit 2
fi

FUNCTIONS_NODE_BIN="$(resolve_functions_node_bin || true)"
if [[ -z "$FUNCTIONS_NODE_BIN" || ! -x "$FUNCTIONS_NODE_BIN/node" || ! -x "$FUNCTIONS_NODE_BIN/npm" ]]; then
  echo "Could not find a usable Node/npm runtime for Firebase Functions dependency installation." >&2
  exit 2
fi

FUNCTIONS_NODE_VERSION="$($FUNCTIONS_NODE_BIN/node -v)"
FUNCTIONS_NODE_MAJOR="$($FUNCTIONS_NODE_BIN/node -p "process.versions.node.split('.')[0]")"

if [[ "$FUNCTIONS_NODE_MAJOR" != "20" ]]; then
  echo "Warning: Node 20 was not found; using $FUNCTIONS_NODE_VERSION only to install deploy-discovery dependencies."
  echo "This may show npm EBADENGINE warnings, but the install intentionally omits dev dependencies."
else
  echo "Using Node $FUNCTIONS_NODE_VERSION for Firebase Functions dependency installation."
fi

echo "Installing Firebase Functions production dependencies only..."
rm -rf functions/node_modules
(cd functions && env PATH="$FUNCTIONS_NODE_BIN:$PATH" npm install --omit=dev --ignore-scripts --no-audit --no-fund --registry=https://registry.npmjs.org)

test -f functions/node_modules/firebase-functions/package.json || {
  echo "firebase-functions SDK was not installed; Firebase deploy cannot discover functions." >&2
  exit 1
}

echo "firebase-functions SDK found."

echo "Selecting Firebase project: $PROJECT_ID"
firebase use "$PROJECT_ID"

echo "Deploying Functions, Firestore rules, and Firestore indexes together..."
env PATH="$FUNCTIONS_NODE_BIN:$PATH" firebase deploy --only functions,firestore:rules,firestore:indexes --project "$PROJECT_ID"
