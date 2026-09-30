#!/usr/bin/env bash

# This script is designed to be sourced by repo-owned deployment/test scripts.
# It keeps Firebase tooling on the exact Node 22 patch pinned for Expo SDK 57.

FITMACROS_NODE_REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
FITMACROS_PINNED_NODE_VERSION="$(tr -d '[:space:]' < "$FITMACROS_NODE_REPO_ROOT/.nvmrc")"

fitmacros_node_version() {
  node -p "process.versions.node" 2>/dev/null || true
}

fitmacros_try_nvm_node() {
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
  nvm install "$FITMACROS_PINNED_NODE_VERSION" >/dev/null
  nvm use "$FITMACROS_PINNED_NODE_VERSION" >/dev/null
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

CURRENT_VERSION="$(fitmacros_node_version)"
if [[ "$CURRENT_VERSION" != "$FITMACROS_PINNED_NODE_VERSION" ]]; then
  fitmacros_try_nvm_node \
    || fitmacros_try_homebrew_node_22 \
    || true
fi

CURRENT_VERSION="$(fitmacros_node_version)"
if [[ "$CURRENT_VERSION" != "$FITMACROS_PINNED_NODE_VERSION" ]]; then
  echo "Node $FITMACROS_PINNED_NODE_VERSION is required for fitmacros development/Firebase tooling." >&2
  echo "Current runtime: ${CURRENT_VERSION:-unavailable}" >&2
  echo "Use an nvm-managed runtime: nvm install $FITMACROS_PINNED_NODE_VERSION && nvm use $FITMACROS_PINNED_NODE_VERSION" >&2
  return 2 2>/dev/null || exit 2
fi

export FITMACROS_NODE_22_BIN="$(command -v node)"
