#!/usr/bin/env bash
set -euo pipefail

PROJECT_ID="${1:-${FIREBASE_PROJECT_ID:-fitmacros-219b1}}"
REGION="${FITMACROS_FIREBASE_REGION:-us-central1}"
BASE_URL="https://${REGION}-${PROJECT_ID}.cloudfunctions.net"

require_command() {
  command -v "$1" >/dev/null 2>&1 || { echo "Missing required command: $1" >&2; exit 2; }
}

verify_options_cors() {
  local function_name="$1"
  local origin="$2"
  local url="${BASE_URL}/${function_name}"
  local response_file
  response_file="$(mktemp)"

  local status
  status="$(curl --silent --show-error --location --output /dev/null --dump-header "$response_file" \
    --write-out '%{http_code}' \
    --request OPTIONS \
    --header "Origin: ${origin}" \
    --header 'Access-Control-Request-Method: POST' \
    --header 'Access-Control-Request-Headers: authorization,content-type' \
    "$url" || true)"

  if [[ "$status" != "204" && "$status" != "200" ]]; then
    echo "CORS preflight failed for ${function_name}: expected 200/204, got ${status}." >&2
    echo "URL: ${url}" >&2
    cat "$response_file" >&2 || true
    rm -f "$response_file"
    exit 1
  fi

  if ! grep -qi '^access-control-allow-origin:' "$response_file"; then
    echo "CORS preflight failed for ${function_name}: missing Access-Control-Allow-Origin." >&2
    echo "URL: ${url}" >&2
    cat "$response_file" >&2 || true
    rm -f "$response_file"
    exit 1
  fi

  if ! grep -qi "^access-control-allow-origin:[[:space:]]*${origin//./\.}" "$response_file"; then
    echo "CORS preflight failed for ${function_name}: Access-Control-Allow-Origin does not match ${origin}." >&2
    echo "URL: ${url}" >&2
    cat "$response_file" >&2 || true
    rm -f "$response_file"
    exit 1
  fi

  rm -f "$response_file"
  echo "✔ ${function_name} CORS preflight accepted ${origin}"
}

require_command curl

if [[ -n "${FITMACROS_VERIFY_ORIGIN:-}" ]]; then
  origins=("${FITMACROS_VERIFY_ORIGIN}")
else
  origins=(
    "https://fitmacros.app"
    "capacitor://localhost"
    "https://localhost"
  )
fi

echo "Verifying Firebase backend CORS contract for ${PROJECT_ID} (${REGION})..."

functions=(
  getDailyLogDaySummary
  listDailyLogDayEntries
  listDailyLogSummariesPage
  logDailyEntryFromTemplate
  logCustomDailyEntry
  upsertDailyAdjustment
  deleteDailyEntry
  createTemplate
  updateTemplate
  deleteTemplate
)

for origin in "${origins[@]}"; do
  echo "Checking origin: ${origin}"
  for function_name in "${functions[@]}"; do
    verify_options_cors "$function_name" "$origin"
  done
done

echo "Firebase backend verification passed."
