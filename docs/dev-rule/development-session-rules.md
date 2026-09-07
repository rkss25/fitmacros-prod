# fitmacros development session rules

Updated: 2026-09-04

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

Phase 1B native ownership transfer is complete under the explicit 2026-09-07 backup-recovery exception. Root `ios/` / `android/` are no longer repository source and remain ignored/generated CNG outputs. The checksum-pinned full legacy baseline archive plus user-confirmed additional legacy backups are the accepted recovery protection for that completed checkpoint; do not reopen Git tag/branch recovery work without new contradictory evidence.

The approved migration PDF controls phase numbering. Historical `Phase 1B.1`–`1B.6` labels are traceability-only. Phase 1A is closed with a 2026-09-05 explicit user waiver of item 4 runtime screenshots. The real nine-item **Phase 1B — Create the Expo universal foundation** is accepted as of 2026-09-07; item 4 used the explicit user-approved backup-recovery exception and CNG now owns generated native roots. **Phase 1C — Migrate Brain/domain contracts first** is accepted after the 2026-09-07 Workflow 1 gate passed 56/56 test files, 404/404 tests and `tsc --noEmit`. **Phase 1D — Data, Firebase and environment abstraction** is accepted after its Workflow 1 gate passed source/adapter validation, 8/8 focused files / 30/30 tests and TypeScript. On 2026-09-07 the user explicitly accepted **Phase 1E — Universal design system and UI primitives** for sequencing while deferring its formal Workflow 1 gate (`npm run migration:phase1e:validate`) until later. After reviewing the delivered Phase 1F implementation, the user explicitly authorized Phase 1G; therefore **Phase 1F — Expo Router and web route architecture** is accepted for sequencing while its formal dependency-backed gate remains deferred. The user subsequently accepted **Phase 1G — Public website, SEO and PWA migration** and **Phase 1H — Authentication/session migration** for sequencing while their formal gates remain deferred. The user then explicitly accepted **Phase 1I — Protected feature migration sequence** for sequencing while its dependency-backed/native evidence remains deferred and authorized **Phase 1J — Web-only integrations** as the final implementation phase for this session. Phase 1J is now the active implementation candidate. Stop before **Phase 1K — Vercel/build/release pipeline migration**; next run the deferred validation chain and prepare the requested new-session handoff.

Preserve approved early groundwork without treating later phases as automatically accepted: `src/runtime/**`, `src/platform/**` and `src/data/**` contain accepted Phase 1C/1D contracts; `src/design/**` and `src/components/primitives/**` contain the user-accepted Phase 1E implementation whose formal gate is deferred; `src/app/**` plus `src/navigation/routes/**` preserve the Phase 1F route architecture; the `(public)` group consumes the Phase 1G universal public renderer, `(auth)` consumes the Phase 1H universal login/session boundary, and Phase 1I routes onboarding/protected entries through the approved universal protected-feature boundary with a `.web` legacy/reference runtime bridge and browser-free native compile surfaces; and `src/web/**` contains the Expo SEO/PWA boundaries used by Phase 1G. `src/legacy-app/` remains the Vite reference until Phase 1M cutover.

The active `vercel.json` and Vite deployment remain production-authoritative; `vercel.expo-preview.json` is preview-only. Provider differences stay behind `src/platform/**` / `src/data/**`; universal code must not import Firebase, Paddle, AdSense, browser camera, Capacitor, or deferred native SDKs directly.

`src/core/engine/**` remains the canonical Brain owner and `src/domain/**` the canonical product-rule owner. Universal consumers use `src/runtime/**` and `src/domain/indexPublic.js`; do not duplicate formulas/decisions or add React, Zustand, provider SDK, browser, or native-runtime ownership to `src/runtime/**`.

Keep `npm run expo:integration:gate`, `npm run expo:native:prebuild:validate`, and `npm run expo:assets:validate` as regression guards. Generated Expo native roots stay ignored/untracked under CNG; do not reintroduce the removed legacy Capacitor `ios/` / `android/` trees into the active migration repository.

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

## Development workflows

`docs/dev-rule/development-workflows.md` is the single authority for `Workflow 1 — Online Repo`, `Workflow 2 — Local Mac`, and `Workflow 3 — Direct Local Agent`. Workflow 1 is the default unless the user explicitly selects local/native or direct local-agent work. Once identified, follow the workflow automatically; do not ask the user to explain it again.

Workflows 1 and 2 require the AI to deliver the complete updated repository ZIP. If StackBlitz exports only a partial workspace, reconcile it with the last authoritative full-repo artifact; do not make the user reconstruct the full ZIP. Workflow 3 applies only when an explicitly chosen local agent edits the actual local repo.

Do not add routine Git/sync/recovery steps when StackBlitz and GitHub are already in sync. Use `npm run stackblitz:sync-status` only when sync is genuinely in question. `npm run stackblitz:hard-sync` is destructive and explicitly makes StackBlitz `main` match `origin/main`. Workflow mechanics never override migration, source-of-truth, validation, platform, Firebase, security, or no-regression rules.

## Authoritative repo scripts

These are task-specific repository tools, not default workflow steps. Use them only when the current task genuinely requires them; the canonical Workflow 1/2/3 mechanics remain in `docs/dev-rule/development-workflows.md`.

Do not recreate these tools from memory.

### Optional local/native helpers

Repository-owned local/native sync, backup/restore, and packaging helpers may remain available under `scripts/`, but they are not default Workflow 1/2/3 steps. Use them only when the current task genuinely requires local/native repository handling; do not make the user run recovery or packaging procedures merely to continue ordinary development.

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

The repo pins Node `22.23.1` in `.nvmrc`, and deployment/Firestore-test scripts source `scripts/activate-node-22.sh`. The helper prefers nvm for that exact patch and fails closed if the active runtime does not match; a Homebrew `node@22` fallback is accepted only when it resolves to the pinned patch. Firebase commands use `scripts/run-firebase-cli.sh` and must not install Firebase through `npx`. Firestore rules tests run through `scripts/run-firestore-rule-tests.sh` with the explicit pinned Node binary.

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

All Firebase scripts must run from the repo root, activate the exact pinned Node `22.23.1` runtime, reject internal-registry lockfiles, and use the repo-validated standalone Firebase CLI. Every deploy that includes Firestore rules must install root dependencies and pass emulator tests before release. Deploys that include Functions must also install Functions dependencies from the committed lockfile, pass Functions tests, deploy the named resources together, and verify the deployed backend contract.

## Dependency rules

The root app and `functions/` both require Node 22 or newer.

When package files change, update the matching lockfile in the same pass using the public npm registry:

```bash
npm install --registry=https://registry.npmjs.org
npm --prefix functions install --registry=https://registry.npmjs.org
```

Use `npm ci` for clean installs. Local `node_modules`, `functions/node_modules`, build output, IDE caches, and platform build folders are expected during development but must remain ignored/untracked and must never be included in a delivered repo ZIP. `repo:hygiene:validate` checks source-control hygiene rather than treating a normal local dependency install as repo pollution; the packaging helper owns final generated-artifact exclusion. Check `npm outdated`, both production audits, and both test suites before delivery. Do not force incompatible major upgrades; document upstream peer blockers instead.

## Current universal migration checkpoint

As of 2026-09-07, master-plan Phases 1A-1D are closed/accepted under their recorded evidence and exceptions. Phase 1D passed `npm run migration:phase1d:validate` in Workflow 1 StackBlitz with 8/8 focused files, 30/30 tests and TypeScript. The user explicitly accepted Phase 1E for sequencing while deferring `npm run migration:phase1e:validate`; that command still must be run and its result recorded. The user then authorized Phase 1G after reviewing the Phase 1F delivery, so Phase 1F is accepted for sequencing while `npm run migration:phase1f:validate` remains deferred. Phase 1G, Phase 1H and Phase 1I are user-accepted for sequencing with their formal/dependency-backed evidence deferred as recorded. Phase 1J web-only integrations is the active implementation candidate. The legacy React/Vite UI remains the production/reference implementation; the Phase 1I `.web` bridge reuses that reference rather than retiring it, browser-free native compile surfaces do not constitute actual native compile/launch evidence, and the Phase 1J `.web` provider boundaries do not authorize Phase 1K build/deployment ownership changes.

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
