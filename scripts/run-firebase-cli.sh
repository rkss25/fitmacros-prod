#!/usr/bin/env bash
set -euo pipefail

EXPECTED_VERSION="${FIREBASE_CLI_VERSION:-15.24.0}"
FIREBASE_BIN="${FIREBASE_BIN:-firebase}"

if ! command -v "$FIREBASE_BIN" >/dev/null 2>&1; then
  echo "Firebase CLI is not installed." >&2
  echo "Run: bash scripts/setup-firebase-cli.sh" >&2
  exit 2
fi

ACTUAL_VERSION="$($FIREBASE_BIN --version 2>/dev/null | tr -d '\r' | tail -n 1)"
if [[ "$ACTUAL_VERSION" != "$EXPECTED_VERSION" ]]; then
  echo "Firebase CLI ${EXPECTED_VERSION} is required. Current: ${ACTUAL_VERSION:-unknown}." >&2
  echo "Run: bash scripts/setup-firebase-cli.sh" >&2
  exit 2
fi

exec "$FIREBASE_BIN" "$@"
