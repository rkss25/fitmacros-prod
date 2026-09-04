# fitmacros development session rules

Updated: 2026-09-03

Use these rules for every fitmacros development, audit, cleanup, deployment, and handoff session.

## Source of truth and role

Continue the existing codebase as a senior engineer. Do not restart, redesign, or roll back approved work.

Source-of-truth order:

1. latest uploaded full repo ZIP
2. attached task/audit documents
3. approved in-session changes
4. latest explicit user instruction

Verify docs against code. Code is authoritative unless the user explicitly says otherwise. Always style the product as `fitmacros`.

Never overwrite newer work, assume functionality without checking, reimplement existing features, remove intended features/placeholders without approval, mix unrelated work, or commit generated dependency/build folders.

### Approved universal React Native migration precedence

The Expo + React Native + React Native Web universal migration is explicitly approved and is governed by `docs/migration/react-native/MASTER-PLAN.md` and the current checkpoint in `docs/migration/react-native/STATUS.md`. That approval supersedes only legacy instructions that would otherwise require React/Vite/Capacitor to remain the permanent application architecture.

Until the migration reaches an explicitly approved production cutover, the existing React/Vite/Capacitor application remains the live production implementation and the behavioral/visual reference. Do not remove or bypass it merely because migration work has started.

All non-conflicting rules in this file remain binding throughout the migration, including source-of-truth discipline, Firebase production safety, tests, accessibility, security, documentation, release planning, full-repository ZIP delivery, environment-file preservation, and truthful validation claims. The latest user-approved complete migration checkpoint becomes the ongoing repository source of truth; future migration work must never restart from an older baseline.

During the mixed Phase 1 migration window, Capacitor commands and the committed `ios/` / `android/` projects remain legacy production/reference operations. Expo/CNG work must follow the active migration checkpoint in `docs/migration/react-native/STATUS.md`; do not run Expo Prebuild over the committed Capacitor native projects unless a later approved checkpoint explicitly transfers native-project ownership.

During Phase 1B.2 and later mixed-runtime checkpoints, `src/app/` is the Expo Router namespace and `src/legacy-app/` preserves the current React/Vite orchestration until cutover. Do not move product features into `src/app/` outside the specifically authorized migration subphase, and do not route new Vite work back into `src/app/`.

From Phase 1B.3 onward, `app.config.ts` may declare the migration-side Expo static web output and `src/web/**` owns migration-only web/PWA/SEO boundaries. The active `vercel.json` and Vite production deployment remain authoritative until explicit cutover; `vercel.expo-preview.json` is preview-only and must not silently replace production.

From Phase 1B.4 onward, provider differences belong behind `src/platform/**` and `src/data/**` contracts/adapters. Universal feature/store/Brain code must not import Firebase SDKs, Paddle, AdSense, browser camera APIs, Capacitor plugins, or deferred native SDKs directly. Web adapters may delegate to the verified legacy owners during the dual-runtime window; native adapters must remain explicit pending/no-op boundaries until their provider implementation is authorized rather than falling back to WebView/Capacitor/browser code.

From Phase 1B.5 onward, `src/core/engine/**` remains the canonical Brain calculation owner and `src/domain/**` remains the canonical product-rule owner. Universal consumers must use the typed `src/runtime/**` compatibility boundary and `src/domain/indexPublic.js`; do not duplicate Brain formulas, domain decisions, or platform-specific copies. `src/runtime/**` must remain free of React UI, Zustand ownership, Firebase/provider SDKs, and browser/native runtime assumptions. The pure `buildSelectedCoreEngineOutput` implementation belongs to the universal Brain runtime while the legacy store selector only delegates to it during the mixed-runtime window.

Phase 1B.6 is accepted. Foundation integration remains validated through `npm run expo:integration:gate`. Never run Expo Prebuild directly against the committed legacy native folders; use `npm run expo:native:prebuild:validate`, which generates clean projects only in a temporary copy and verifies the legacy native directory hashes remain unchanged. `npm run expo:assets:validate` remains required before Expo static export so partial repository/workspace uploads cannot silently omit registered public binary assets. Phase 1C feature migration is now authorized only checkpoint-by-checkpoint, beginning with onboarding + profile fundamentals; do not migrate later features opportunistically.

## Investigation and implementation

Before changes:

1. read this file and all attached instructions
2. inspect the actual repo and relevant callers
3. verify what exists, what is missing, and what is risky
4. identify whether the issue is code, deployment, Firebase, stale frontend, native shell, state, or configuration
5. use the smallest correct fix

Do not diagnose from symptoms alone when code is available. Do not claim success without direct validation.

Keep business logic in domain/store/service/repository/backend layers, Firebase access in approved boundaries, reusable UI in shared components/styles/tokens, and native concerns in native helpers/config/scripts/platform folders.

All changes must consider desktop web, mobile web, iOS, and Android unless explicitly scoped. UI work includes no new console or accessibility noise in the touched scope.

## Documentation

Update the admin Wiki under `src/features/wiki/wikiContent/` when behavior, calculations, stores, Firebase paths, billing, routing, shared UI, tokens, deployment, or admin operations change.

Update `CHANGELOG.md`, relevant docs, and `DELETIONS.md` when applicable. Never put secrets or private data in docs.

## Office and home workflows

### Office

```text
ChatGPT full repo ZIP
→ StackBlitz GitHub-backed project
→ GitHub
→ Vercel frontend deploy
→ Google Cloud Shell for Firebase deploys
```

### Home

```text
latest approved repo ZIP
→ local Mac repo sync
→ install only when package files changed
→ build + Capacitor sync
→ iOS/Android testing
→ package full repo
→ sync back through StackBlitz/GitHub
```

Default paths:

```text
Repo:   $HOME/myFiles/Micro SaaS/fitmacros/Local Native/fitmacros
Backup: $HOME/myFiles/Micro SaaS/fitmacros/Backup/Repositories
```

Override with `FITMACROS_LOCAL_REPO` and `FITMACROS_BACKUP_ROOT`. Never commit username-specific paths.

## Authoritative repo scripts

Do not recreate these workflows from memory.

### Local native ZIP sync

```bash
ZIP="$HOME/Downloads/<latest-full-repo>.zip"
LOCAL_REPO="$HOME/myFiles/Micro SaaS/fitmacros/Local Native/fitmacros"
unzip -p "$ZIP" scripts/sync-local-native-repo-from-zip.sh > /tmp/fitmacros-sync-local-native-repo.sh
chmod +x /tmp/fitmacros-sync-local-native-repo.sh
FITMACROS_LOCAL_REPO="$LOCAL_REPO" FITMACROS_OPEN_PLATFORM=both /tmp/fitmacros-sync-local-native-repo.sh "$ZIP"
cd "$LOCAL_REPO"
```

### Restore local backup

```bash
cd "$HOME/myFiles/Micro SaaS/fitmacros/Local Native/fitmacros"
bash scripts/restore-local-native-repo-backup.sh
```

### Package local repo

```bash
cd "$HOME/myFiles/Micro SaaS/fitmacros/Local Native/fitmacros"
npm run repo:zip-local
```


### Release planning

Before answering whether Firebase, Vercel, or native sync is required, classify touched files with the repo-owned planner when a file list is available:

```bash
npm run release:plan -- <changed-file-1> <changed-file-2>
```

In a git checkout:

```bash
npm run release:plan -- --git
```

The planner does not deploy. It identifies whether the change needs a backend Firebase deploy, full Firebase deploy, Vercel frontend deploy, native Capacitor sync, or dependency install.

### Firebase CLI and Node setup

Install or update the repo-validated standalone Firebase CLI before local or Cloud Shell deployment:

```bash
bash scripts/setup-firebase-cli.sh
```

The repo pins Node 22 in `.nvmrc`, and deployment/Firestore-test scripts source `scripts/activate-node-22.sh`. It selects Node 22 through Cloud Shell `nvm` or the local Homebrew `node@22` install and refuses to continue on another major. Firebase commands use `scripts/run-firebase-cli.sh` and must not install Firebase through `npx`. Firestore rules tests run through `scripts/run-firestore-rule-tests.sh`, which invokes Vitest with that explicit Node 22 binary instead of the standalone CLI's embedded runtime.

### Firestore-only deploy

Rules + indexes only, after emulator tests pass:

```bash
bash scripts/deploy-firestore.sh fitmacros-219b1
```

Use this only when `firestore.rules` and/or `firebase.indexes.json` changed while Functions, Firebase config, and Storage rules did not.

### Firebase backend deploy

Functions + Firestore rules + Firestore indexes:

```bash
bash scripts/deploy-firebase-backend.sh fitmacros-219b1
```

### Full Firebase deploy

Functions + Firestore rules + Firestore indexes + Storage rules:

```bash
bash scripts/deploy-firebase-full.sh fitmacros-219b1
```

The full Firebase script is the default when multiple Firebase resources changed or the user asks for a full Firebase deployment.

### Firebase backend verification

After Firebase deployment, verify production CORS for the server-owned daily-log and template endpoints:

```bash
bash scripts/verify-firebase-backend.sh fitmacros-219b1
```

The deploy scripts run this automatically after a successful deploy. Use `FITMACROS_SKIP_FIREBASE_VERIFY=1` only when Cloud Shell or local networking is unavailable, and state that limitation in the handoff.

All Firebase scripts must run from the repo root, activate the exact Node 22 major, reject internal-registry lockfiles, and use the repo-validated standalone Firebase CLI. Every deploy that includes Firestore rules must install root dependencies and pass emulator tests before release. Deploys that include Functions must also install Functions dependencies from the committed lockfile, pass Functions tests, deploy the named resources together, and verify the deployed backend contract.

## Dependency rules

The root app and `functions/` both require Node 22 or newer.

When package files change, update the matching lockfile in the same pass using the public npm registry:

```bash
npm install --registry=https://registry.npmjs.org
npm --prefix functions install --registry=https://registry.npmjs.org
```

Use `npm ci` for clean installs. Local `node_modules`, `functions/node_modules`, build output, IDE caches, and platform build folders are expected during development but must remain ignored/untracked and must never be included in a delivered repo ZIP. `repo:hygiene:validate` checks source-control hygiene rather than treating a normal local dependency install as repo pollution; the packaging helper owns final generated-artifact exclusion. Check `npm outdated`, both production audits, and both test suites before delivery. Do not force incompatible major upgrades; document upstream peer blockers instead.

## Deployment rules

A ZIP is delivery, not deployment.

- frontend/PWA: StackBlitz/GitHub → Vercel
- Functions: Firebase Functions deploy
- Firestore rules/indexes only: use `scripts/deploy-firestore.sh` when no Function or Firebase-config change is present
- coupled Functions + Firestore: use `scripts/deploy-firebase-backend.sh`
- Storage rules: deploy `storage.rules`
- native: local build/Capacitor sync and native rebuild

Never release a frontend that depends on new Firebase endpoints/rules before the matching Firebase deployment succeeds. Deploy Firebase first for coupled releases.

Every Firebase-affecting handoff must include the full repo ZIP, exact script, resources deployed, frontend/native follow-up, and post-deploy verification. Use `docs/release/release-workflow.md` when deciding deployment scope.

## Validation

Run relevant tests and the strongest available release checks. Never claim a command passed unless it ran.

Standard checks:

```bash
npm run production:readiness:validate
npm run deployment:validate
npm run release:workflow:validate
npm run lint
npm run lint:typography
npm run lint:typography:contrast
npm run test
npm --prefix functions test
npm run build
npm run performance:validate
npm run pwa:validate
npm run native:release:validate
npm run release:validate
```

Run Firestore emulator tests when rules change and Capacitor/native checks when native files or bundled assets change. State exact limitations when a check cannot run.

## Firebase, native, and ads safeguards

### AdSense and ads safety guardrails


- keep client writes in approved repository/API boundaries
- keep server-owned data blocked from direct client writes
- deploy Functions/rules/indexes together when contracts change together
- use Secret Manager for production secrets
- do not weaken rules to bypass deployment problems
- Firebase JS Auth remains the native session source of truth unless explicitly changed
- native billing remains separate from Paddle web billing
- Vercel-only changes do not update installed native apps
- AdSense is web/PWA only, disabled in native shells, consent-gated, and hidden for premium users

## Delivery format

Every implementation response must contain:

1. **Current verified status**
2. **Minimal safe implementation plan**
3. **Delivery** — full updated repo ZIP, folder structure preserved, preserve env files, and exclude generated/local artifacts through the repo packaging contract (`node_modules`, `functions/node_modules`, `dist`, coverage/cache output, platform build output, and local IDE/runtime files)
4. **Change explanation** — file-by-file changes, validation, deployment Yes/No checklist, and confirmation that unrelated areas were untouched

No partial snippets or “insert this” instructions. If ZIP delivery fails, provide complete updated affected files.
