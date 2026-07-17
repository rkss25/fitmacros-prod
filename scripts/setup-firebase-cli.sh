#!/usr/bin/env bash
set -euo pipefail

EXPECTED_VERSION="${FIREBASE_CLI_VERSION:-15.24.0}"

current_version() {
  if command -v firebase >/dev/null 2>&1; then
    firebase --version 2>/dev/null | tr -d '\r' | tail -n 1
  fi
}

CURRENT_VERSION="$(current_version || true)"
if [[ "$CURRENT_VERSION" == "$EXPECTED_VERSION" ]]; then
  echo "Firebase CLI ${EXPECTED_VERSION} is already installed at: $(command -v firebase)"
  exit 0
fi

command -v curl >/dev/null 2>&1 || {
  echo "curl is required to install the official Firebase CLI binary." >&2
  exit 2
}

if [[ -n "$CURRENT_VERSION" ]]; then
  echo "Updating Firebase CLI from ${CURRENT_VERSION} to ${EXPECTED_VERSION} using the official standalone installer..."
  curl -sL https://firebase.tools | upgrade=true bash
else
  echo "Installing Firebase CLI ${EXPECTED_VERSION} using the official standalone installer..."
  curl -sL https://firebase.tools | bash
fi

hash -r
INSTALLED_VERSION="$(current_version || true)"
if [[ "$INSTALLED_VERSION" != "$EXPECTED_VERSION" ]]; then
  echo "Firebase CLI installation completed, but ${EXPECTED_VERSION} was not selected." >&2
  echo "Current version: ${INSTALLED_VERSION:-not found}" >&2
  echo "The official installer may have released a newer version. Update FIREBASE_CLI_VERSION in the repo before deploying." >&2
  exit 2
fi

echo "Firebase CLI ${INSTALLED_VERSION} is ready at: $(command -v firebase)"
