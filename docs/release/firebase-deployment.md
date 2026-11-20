# Firebase deployment

Use the repo-owned scripts from the repository root. Google Cloud Shell is the default deployment environment unless the user explicitly requests local deployment.

## Server configuration after tracked-env retirement

Backend/full deploy requires a local, nonempty, Git-ignored `functions/.env` with target-project runtime settings. Restore it from secure configuration using `functions/.env.example` as a key inventory. Never store provider server keys or signing secrets here: existing `defineSecret()` bindings use Firebase Secret Manager. Firestore-only deploy is unaffected. See `docs/release/secret-handling.md`.

## SEC-01 billing webhook deployment gate (not yet executed)

Before **any** Functions release containing SEC-01, fill `REVENUECAT_WEBHOOK_ALLOWED_ENVIRONMENTS` in the ignored, environment-specific `functions/.env`. The RevenueCat webhook now rejects every event if the allowlist is absent; use `PRODUCTION` for a production-only RevenueCat endpoint, or `SANDBOX` for an isolated test endpoint. Do not put `SANDBOX,PRODUCTION` in a production environment unless dual-environment billing and UID isolation have been explicitly approved and verified.

Verify RevenueCat's actual webhook environment / destination and Paddle notification `occurred_at` contract using controlled **staging** events, and run `npm --prefix functions test` before deploying. Distinct older provider events now cannot replace newer accepted billing state; missing or malformed ordering metadata fails closed. The scheduled premium queue only runs Paddle reconciliation, never for RevenueCat records. RevenueCat remains webhook-authoritative until an independently approved provider-API reconciler exists.

**No Firebase deployment, provider settings update, production webhook test, key rotation, purchase, or data migration is part of SEC-01 source delivery.** Deployment and provider/device evidence must be separately authorized and recorded in `docs/security/SEC-01-billing-integrity.md`.

## SEC-02 scanner cost reservation release gate (not yet deployed)

Meal Scan now reserves the user's daily limit or signup bonus in Firestore **before** Gemini. Each accepted food-photo scan creates an atomic one-shot receipt in the server-owned `_foodScanUsageReservations` collection. Provider failure triggers an idempotent refund; successful estimates retain the debit, and the existing retention job removes stale receipts older than seven days. No new runtime configuration or public Firestore access is required.

**Before separately authorized Firebase deployment**, run `npm --prefix functions test`, the Firestore emulator integration suite, and controlled concurrency tests with synthetic users and a stubbed Gemini client. Verify zero provider invocations on denied reservations, daily/free/premium/bonus accuracy, late failures across UTC day rollover, retried refunds, failure in Firestore settlement/refund, retention, and compatibility with existing barcode and failed-scan cooldown behavior. Do not call real Gemini or change provider credentials as part of this source security delivery. See `docs/security/SEC-02-scanner-cost-reservations.md`.

## SEC-03 semantic Firebase Functions runtime preflight

Before backend/full deploy, the scripts run `node scripts/validate-firebase-runtime-config.mjs` with the ignored `functions/.env` after activating Node 22. The preflight checks required non-secret keys, allowed URLs/origins, price ID shape, isolated RevenueCat environment policy and email/Turnstile configuration, without printing setting values. A nonempty but incomplete `.env` now **fails closed**. Firestore-only deployments are unchanged.

Test independently, without deploying:

```bash
node --test scripts/validate-firebase-runtime-config.test.mjs
node scripts/validate-firebase-runtime-config.mjs --file functions/.env
```

`functions/.env.example` is a blank **key inventory, not a deploy-ready file**. Secret Manager bindings, effective provider credentials, and real browser/native endpoint behavior require separate metadata-only provider checks and staged runtime evidence. See `docs/security/SEC-03-ingress-release-guards.md`.

## Firebase CLI and Node 22

Install or update the approved standalone Firebase CLI:

```bash
bash scripts/setup-firebase-cli.sh
```

The repo currently requires Firebase CLI `15.24.0`. Firebase commands run through `scripts/run-firebase-cli.sh`; the repo does not install `firebase-tools` through `npx`.

The repo pins Node `22.23.1` in `.nvmrc`, and deployment/Firestore-test scripts source `scripts/activate-node-22.sh`. The helper prefers nvm for that exact patch and fails closed unless the active runtime matches it; a Homebrew `node@22` fallback is usable only when it resolves to the pinned patch. This avoids Cloud Shell/runtime drift and the standalone CLI's embedded Node runtime when Vitest is launched.

## Firestore-only deploy

Use this when only `firestore.rules` and/or `firebase.indexes.json` changed:

```bash
bash scripts/deploy-firestore.sh fitmacros-219b1
```

The script:

1. activates Node 22
2. installs root dependencies from `package-lock.json`
3. runs the Firestore emulator suite
4. stops immediately if any rules test fails
5. deploys only Firestore rules and indexes
6. does not install, test, update, or delete Firebase Functions

This is the correct recovery path for a rules-only correction after a partial Functions deployment.

## Backend deploy

Use this when Function code, Firestore rules/indexes, or Firebase backend config changed:

```bash
bash scripts/deploy-firebase-backend.sh fitmacros-219b1
```

The script activates Node 22, installs root dependencies, passes Firestore emulator tests, installs Functions dependencies from the committed lockfile, passes Functions tests, deploys Functions plus Firestore rules/indexes, and runs backend verification.

## Full Firebase deploy

Use this when Storage rules also changed or the user explicitly requests a full Firebase deployment:

```bash
bash scripts/deploy-firebase-full.sh fitmacros-219b1
```

It performs the same preflight checks as the backend script, then deploys Functions, Firestore rules/indexes, and Storage rules.

## Firestore rules tests

Run manually with:

```bash
npm run test:rules
```

The repo-owned runner starts the Firestore emulator through the approved CLI and invokes Vitest with the explicit Node 22 binary selected by `scripts/activate-node-22.sh`.

## Post-deploy verification

Backend and full Firebase deploys automatically verify CORS for the server-owned daily-log and template endpoints from the production web origin plus the current iOS and Android Capacitor origins. Run the check manually with:

```bash
bash scripts/verify-firebase-backend.sh fitmacros-219b1
```

The default origins are:

```text
https://fitmacros.app
capacitor://localhost
https://localhost
```

Override when needed:

```bash
FITMACROS_VERIFY_ORIGIN="https://localhost" bash scripts/verify-firebase-backend.sh fitmacros-219b1
```

Use `FITMACROS_SKIP_FIREBASE_VERIFY=1` only when Cloud Shell or local networking is unavailable. State the limitation in the handoff and run verification as soon as networking is restored.

## Deployment safeguards

- Never release a frontend that depends on new Firebase rules or endpoints before Firebase succeeds.
- Never weaken Firestore rules to bypass emulator failures.
- Never deploy Functions for a rules-only correction.
- Never continue after Firestore or Functions tests fail.
- Lockfiles must use the public npm registry and remain committed with matching package files.
- A single upstream `node-domexception` warning may appear during Functions dependency installation; do not force an unsafe transitive override.
- A ZIP handoff is delivery, not deployment.
