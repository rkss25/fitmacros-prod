#!/usr/bin/env bash

# This script is designed to be sourced by repo-owned deployment/test scripts.
# It keeps Firebase tooling on the same Node 22 major targeted by Functions.

fitmacros_node_major() {
  node -p "process.versions.node.split('.')[0]" 2>/dev/null || true
}

fitmacros_try_nvm_node_22() {
  local nvm_script=""
  local candidate=""

  for candidate in \
    "${NVM_DIR:-$HOME/.nvm}/nvm.sh" \
    "$HOME/.nvm/nvm.sh" \
    "/usr/local/nvm/nvm.sh"; do
    if [[ -s "$candidate" ]]; then
      nvm_script="$candidate"
      break
    fi
  done

  [[ -n "$nvm_script" ]] || return 1

  set +u
  # shellcheck disable=SC1090
  source "$nvm_script"
  nvm install 22 >/dev/null
  nvm use 22 >/dev/null
  set -u
}

fitmacros_try_homebrew_node_22() {
  command -v brew >/dev/null 2>&1 || return 1

  local prefix=""
  prefix="$(brew --prefix node@22 2>/dev/null || true)"
  [[ -n "$prefix" && -x "$prefix/bin/node" ]] || return 1

  export PATH="$prefix/bin:$PATH"
  hash -r
}

CURRENT_MAJOR="$(fitmacros_node_major)"
if [[ "$CURRENT_MAJOR" != "22" ]]; then
  fitmacros_try_nvm_node_22 \
    || fitmacros_try_homebrew_node_22 \
    || true
fi

CURRENT_MAJOR="$(fitmacros_node_major)"
if [[ "$CURRENT_MAJOR" != "22" ]]; then
  echo "Node 22 is required for fitmacros Firebase deployment and Firestore rules tests." >&2
  echo "Current runtime: $(node -v 2>/dev/null || echo unavailable)" >&2
  echo "Cloud Shell: nvm install 22 && nvm use 22" >&2
  echo "macOS Homebrew: export PATH=\"$(brew --prefix node@22 2>/dev/null || echo /opt/homebrew/opt/node@22)/bin:\$PATH\"" >&2
  return 2 2>/dev/null || exit 2
fi

export FITMACROS_NODE_22_BIN="$(command -v node)"
