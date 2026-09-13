# fitmacros release workflow

Use this guide to decide what a repository change actually needs. The release planner classifies change scope; it does not deploy anything.

## Release planner

Analyze known changed files:

```bash
npm run release:plan -- <changed-file-1> <changed-file-2>
```

From a Git checkout:

```bash
npm run release:plan -- --git
```

From a generated path list:

```bash
git diff --name-only HEAD | npm run release:plan -- --stdin
```

The planner distinguishes:

- Vercel web deploy
- Firestore-only deploy
- Firebase backend/full deploy
- native binary/build requirement
- native validation requirement
- EAS Update candidate
- dependency install
- no runtime deploy for docs/test-only changes

`EAS Update candidate` is classification only. Never publish an OTA update automatically; runtimeVersion/channel policy and release approval must exist first.

## Native build/evidence lane (Phase 2A/2B/2C gates)

Phase 2A configures native identities/build variants/signing policy; Phase 2B adds native auth/link configuration; Phase 2C adds the native protected navigation shell. Their formal native/EAS/device evidence remains open even while later source work is sequenced by explicit user approval. Repository-side validation includes:

```bash
npm run migration:phase2a:validate
npm run native:doctor
npm run native:prebuild:development
```

Development/preview/production EAS profiles use remote credentials; signing secrets are never repository source. After the 2026-09-11 validation correction, do not start EAS linkage until a clean dependency-backed replay passes `npm ci`, `npm run migration:phase2a:validate`, deterministic Doctor/dependency checks, development CNG prebuild, and the Expo web build. The existing `.expo/` ignore rule must be reconciled against actual Git tracking state in the Git-backed workspace rather than duplicated.

EAS project linkage and actual credentials/builds require the user's Expo/Apple/Google account state. If the project is not yet linked, use `npx eas-cli@latest init` only after those local/repository gates are clean and commit only the non-secret project linkage that command requires. Do not activate EAS Update or run a production store build merely to satisfy Phase 2A evidence.

## Phase 1K web pipeline

The migration branch now has a first-class Expo web release path:

```bash
npm run web:build
npm run web:preview
```

`npm run web:build` performs the Expo static export and the existing SEO/PWA post-processing checks. `npm run web:preview` serves `dist/` with clean static-route resolution.

`vercel.expo-preview.json` is the Expo migration configuration. It uses:

- build command: `npm run web:build`
- output directory: `dist`
- `npm ci`
- clean URLs
- the existing Firebase auth-helper rewrite
- the existing security/CSP, PWA and X-Robots header contract

The active `vercel.json` is the Expo/React Native Web production configuration (`npm run web:build` → `dist`). Forward Vite/Capacitor ownership is retired. Rollback is the separately frozen `fitmacros-phase1-legacy-rollback-2026-09-09.zip` artifact documented in `docs/migration/react-native/LEGACY-ROLLBACK-REPOSITORY.md`; the forward repository does not retain `vercel.legacy.json`.

## Lightweight migration validation

Normal migration validation is deliberately small and deterministic:

```bash
npm run validate
```

For Phase 1M source/readiness by itself:

```bash
npm run migration:phase1m:source:validate
```

For the deterministic focused Phase 1M regression:

```bash
npm run migration:phase1m:test
npm run expo:typecheck
```

The routine gate does not rerun every historical phase, provider-heavy browser suites, Expo export or native toolchains. Pending production-like preview/account/provider/native evidence is tracked by the Phase 1M ledgers rather than turned into a source-validation failure.

### Phase 1M pre-cutover evidence

When a production-like Vercel preview is actually available, use the explicit cutover-only actions:

```bash
npm run web:build
npm run migration:phase1m:preview:smoke -- https://<preview-host>
npm run migration:phase1m:rehearse
```

The rehearsal is local and no-side-effect; it proves the Expo candidate can replace and then restore the exact legacy Vercel configuration in a temporary workspace. It does not deploy anything.

The Phase 1 hard exit also carries forward real native viability evidence from the accepted Phase 1L gate:

```bash
npm run native:doctor
npm run native:prebuild:clean
npm run native:compile:ios
npm run native:compile:android
npm run native:smoke:ios -- /today
npm run native:smoke:android -- /today
```

Expo production promotion and forward runtime retirement are recorded. Continue the short live smoke (`npm run migration:phase1m:production:smoke`) plus authenticated browser checks until stability is confirmed. If rollback is required, deploy the separately frozen legacy rollback repository rather than reconstructing Vite/Capacitor inside the forward Expo repository.

## Firebase deployment decisions

### Firestore-only

```bash
bash scripts/deploy-firestore.sh fitmacros-219b1
```

Use only when Firestore rules/indexes changed without Functions, Firebase config or Storage-rule changes.

### Firebase backend

```bash
bash scripts/deploy-firebase-backend.sh fitmacros-219b1
```

Use when Functions or Firebase backend configuration changed.

### Full Firebase

```bash
bash scripts/deploy-firebase-full.sh fitmacros-219b1
```

Use when Storage rules changed or a full Firebase deployment is explicitly required.

Firebase deployment scripts retain rules tests, Functions tests where applicable, pinned CLI/runtime checks and post-deploy backend verification.

## Native release classification

Shared JS/TS or native JS/TS may be an EAS Update candidate when it does not change native dependencies/configuration. Native dependency/config/plugin/permission changes require a new native build rather than OTA-only delivery.

The planner reports the distinction. Phase 1K does not auto-run EAS Update or create store binaries.

## Full-repository handoff

Create a CNG-safe full repository ZIP with:

```bash
npm run repo:zip-local
```

The package preserves source/config/docs and repo-owned environment files. It excludes generated/dependency/build artifacts including `node_modules`, `functions/node_modules`, `dist`, `.expo`, generated root `ios/` and `android/`, coverage and caches. `.git` is preserved when it exists.

## Handoff rule

Every implementation handoff should state:

- Vercel deploy: Yes/No; preview or production
- Firebase deploy: Yes/No
- native build/validation: Yes/No
- EAS Update: candidate/not applicable; never auto-publish
- dependency install: Yes/No
- exact validation that actually ran

Do not convert a test-harness or orchestration problem into a product blocker. Block only on failures that demonstrate a real product, architecture, security, compile/build or explicit master-plan requirement problem.
