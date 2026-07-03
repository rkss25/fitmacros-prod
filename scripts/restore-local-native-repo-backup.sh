#!/usr/bin/env bash
set -euo pipefail

LOCAL_REPO="${FITMACROS_LOCAL_REPO:-/Users/rkss25/myFiles/Micro SaaS/fitmacros/Local Native/fitmacros}"
BACKUP_ROOT="${FITMACROS_BACKUP_ROOT:-/Users/rkss25/myFiles/Micro SaaS/fitmacros/Backup/Repositories}"
BACKUP_TO_RESTORE="${1:-}"

if [[ -z "$BACKUP_TO_RESTORE" ]]; then
  BACKUP_TO_RESTORE="$(find "$BACKUP_ROOT" -maxdepth 1 -type d -name 'fitmacros_backup_*' -print 2>/dev/null | sort | tail -1)"
fi

if [[ -z "$BACKUP_TO_RESTORE" || ! -d "$BACKUP_TO_RESTORE" ]]; then
  echo "Backup folder not found. Pass a backup folder path, or check: $BACKUP_ROOT" >&2
  exit 2
fi

if [[ ! -f "$BACKUP_TO_RESTORE/package.json" ]]; then
  echo "Backup does not look like a fitmacros repo because package.json is missing: $BACKUP_TO_RESTORE" >&2
  exit 2
fi

mkdir -p "$BACKUP_ROOT"
TIMESTAMP="$(date +%Y%m%d_%H%M%S)"
PRE_RESTORE_BACKUP="$BACKUP_ROOT/fitmacros_before_restore_$TIMESTAMP"

echo "Backing up current repo before restore..."
if [[ -d "$LOCAL_REPO" ]]; then
  rsync -a --delete \
    --exclude 'node_modules/' \
    --exclude 'functions/node_modules/' \
    --exclude 'dist/' \
    "$LOCAL_REPO"/ "$PRE_RESTORE_BACKUP"/
  echo "Current repo backup saved to: $PRE_RESTORE_BACKUP"
else
  mkdir -p "$LOCAL_REPO"
fi

echo "Restoring backup: $BACKUP_TO_RESTORE"
rm -rf "$LOCAL_REPO/node_modules" "$LOCAL_REPO/functions/node_modules" "$LOCAL_REPO/dist"
rsync -a --delete \
  --exclude '.git/' \
  --exclude 'node_modules/' \
  --exclude 'functions/node_modules/' \
  --exclude 'dist/' \
  "$BACKUP_TO_RESTORE"/ "$LOCAL_REPO"/

cd "$LOCAL_REPO"

echo "Restore complete. Run install and validation before testing:"
echo "cd \"$LOCAL_REPO\""
echo "npm install"
echo "cd functions && npm install && cd .."
echo "npm run lint && npm run lint:typography && npm run lint:typography:contrast && npm run baseline:validate && npm run native:phase01:validate && npm run native:phase2:validate && npm run native:phase3:validate && npm run native:phase4:validate && npm run native:phase5:validate && npm run native:validate"
echo "npm run build && npm run pwa:runtime && npm run pwa:validate && npm run mobile:validate && npm run capacitor:validate && npm run native:validate && npm run cap:sync"
echo "npm run baseline:validate && npm run native:phase01:validate && npm run native:phase2:validate && npm run native:phase3:validate && npm run native:phase4:validate && npm run native:phase5:validate && npm run native:validate"
echo "rm -rf dist"
echo "npx cap open ios"
echo "npx cap open android"
