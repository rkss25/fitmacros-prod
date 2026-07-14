# Firebase deployment

Use the repo-owned scripts; do not recreate deployment commands from memory. Run commands from the repository root in Google Cloud Shell unless the user explicitly asks for local deployment.

## Backend deploy

Deploys Functions, Firestore rules, and Firestore indexes:

```bash
bash scripts/deploy-firebase-backend.sh fitmacros-219b1
```

Use this when backend Function code, Firestore rules, or Firestore indexes changed but Storage rules did not.

## Full Firebase deploy

Deploys Functions, Firestore rules, Firestore indexes, and Storage rules:

```bash
bash scripts/deploy-firebase-full.sh fitmacros-219b1
```

Use this by default when multiple Firebase resources changed or when the user asks for a full Firebase deployment.

## Post-deploy verification

Both deploy scripts automatically verify the deployed server-owned daily-log and template endpoint CORS contract after deployment. To run verification manually:

```bash
bash scripts/verify-firebase-backend.sh fitmacros-219b1
```

The verification sends production-origin CORS preflight checks to:

- `getDailyLogDaySummary`
- `listDailyLogDayEntries`
- `listDailyLogSummariesPage`
- `logDailyEntryFromTemplate`
- `logCustomDailyEntry`
- `upsertDailyAdjustment`
- `deleteDailyEntry`
- `createTemplate`
- `updateTemplate`
- `deleteTemplate`

Default origin:

```text
https://fitmacros.app
```

Override when needed:

```bash
FITMACROS_VERIFY_ORIGIN="https://staging.fitmacros.app" bash scripts/verify-firebase-backend.sh fitmacros-219b1
```

Use `FITMACROS_SKIP_FIREBASE_VERIFY=1` only when Cloud Shell or local networking is unavailable. If skipped, state the limitation in the handoff and run manual verification as soon as possible.

## Script contract

The deployment scripts require Node 22+, use Firebase CLI `15.23.0`, reject internal-registry lockfiles, install Functions dependencies from the committed lockfile, verify `firebase-functions` exists, run Functions tests before deployment, deploy coupled Firebase resources together, and verify the deployed backend after deployment.

For coupled frontend/backend releases, deploy Firebase successfully before releasing the dependent Vercel frontend. A ZIP handoff is not a deployment.
