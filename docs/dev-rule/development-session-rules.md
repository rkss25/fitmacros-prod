# fitmacros development session rules

Updated: 2026-09-14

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

The Expo + React Native + React Native Web universal migration is approved and governed by `docs/migration/react-native/MASTER-PLAN.md` plus the latest explicit user instruction. On 2026-09-10 the user explicitly directed the forward repository to become fully Expo-owned now, with rollback safety moved to the separately frozen legacy artifact.

Current forward ownership is non-negotiable:

- Expo Router is the sole application router.
- `npm run dev`, `npm run build`, and `npm run preview` are Expo-owned.
- `vercel.json` is the Expo/React Native Web production configuration.
- `src/legacy-app`, Vite application bootstrap/config, Capacitor configuration/runtime dependencies, and the transitional `AuthenticatedShell`/`AppShell` bridge are retired from the forward repository and must not be recreated.
- The frozen rollback artifact is documented in `docs/migration/react-native/LEGACY-ROLLBACK-REPOSITORY.md` and remains recovery material only.

The forward migration has since advanced through Phase 2K at source level. Phase 2A–2E establish native identity/auth/navigation/forms/lists plus the real-feature corrective integration; Phase 2F adds native motion/haptics; Phase 2G native SVG charts; Phase 2H Expo Camera assisted entry; Phase 2I RevenueCat billing; Phase 2J native analytics/Crashlytics/notifications/consent; and Phase 2K AdMob under Premium/consent/UMP/ATT gates. The 2026-09-13 post-Phase-2K validation campaign reconciled the root lock/dependency graph, cleared strict TypeScript/focused Phase 2 tests, validated web/PWA and isolated CNG generation, closed Stage 5 backend safety under Workflow 2 with Functions **133/133** and Firestore rules **43/43**, and proved real `fitmacrosdev` iOS plus Android application compiles from a disposable no-space validation copy. The approved Android compatibility corrective pins `react-native-google-mobile-ads` exactly to `16.3.4`. EAS builds, native install/launch, real-device/provider/signing/link/store/performance/accessibility/privacy evidence, and authorized Firebase deployment remain open. **On 2026-09-14 the user explicitly authorized Workflow 1 source implementation to continue before those remaining native/runtime gates so daytime development can finish first. This sequencing override applies to source work only: Phase 2L must stay narrow and product-driven, and Phase 2M plus all deferred native/external evidence remain open until Workflow 2.** See `docs/migration/react-native/WORKFLOW1-REACT-NATIVE-COMPLETION-AUDIT-2026-09-14.md`.

Provider differences stay behind `src/platform/**` / `src/data/**`; shared Brain/domain/state/data contracts remain canonical. Generated Expo native roots stay ignored/untracked under CNG. Validation must be proportional and evidence-driven, with stateful cross-route/runtime checks added where source-only validators cannot prove behavior.

Do not force push, rewrite Git history, reset destructively, or perform destructive Git cleanup unless explicitly authorized and genuinely necessary.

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

The planner does not deploy. It distinguishes Vercel web deploy, Firestore-only/Firebase backend/full deploy, native binary/build requirement, native validation, EAS Update candidacy, dependency install, and no-runtime-deploy docs/test-only changes. EAS Update classification never auto-publishes an OTA update.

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

As of 2026-09-13, Phase 2A through Phase 2K are source-implemented and accepted for migration sequencing, with formal runtime/external acceptance still open. The post-Phase-2K campaign has completed/understood Stages 1–5 under Workflow 2: Functions **133/133** and Firestore emulator/rules **43/43** pass without deployment. Stage 6 compile proof is now green on both platforms from a disposable no-space validation copy: the real `fitmacrosdev` iOS application compile passes, and Android `:app:assembleDebug` passes after pinning `react-native-google-mobile-ads` exactly to `16.3.4` to avoid the Google Mobile Ads SDK 25.4.0 / Kotlin metadata 2.3.0 incompatibility with Expo SDK 57 Kotlin 2.1.20. The synchronized Mac has the required Xcode/iOS Simulator/CocoaPods/Android SDK/ADB/Java toolchain, and the `Medium_Phone` AVD has booted as `emulator-5554`. APK installation and protected-route smoke were not completed because the preservation-log step was skipped before the first install attempt; this remains pending evidence rather than a failure. iOS simulator launch, EAS/device/provider/store/privacy/deployment evidence remain open. Active `vercel.json` is the Expo/React Native Web production configuration. Vite/Capacitor/`src/legacy-app` are retired from the forward repository; rollback/reference safety lives in the separately frozen legacy rollback artifact. Root `ios/` and `android/` remain generated CNG outputs, not repository source. **The 2026-09-14 Workflow 1 sequencing override supersedes that older procedural stop for source development only. Phase 2L Increment 1 policy, Increment 2 first-release parity, Increment 3 Phase 2M source preparation, and the final Phase 2M source-side E2E/release-gate harness are now implemented. Native profile photo/quota/account lifecycle and navigation-owned More/settings are active; Brain memory/session warmup/Admin remain intentionally unactivated after consumer audit; user-facing migration placeholders in normal native public/not-found flows are removed; production RevenueCat/AdMob fail-closed source policy is guarded. `expo-image-picker` means current native build evidence must be refreshed. Phase 2M itself remains OPEN: Android/iOS install-launch smoke, EAS/device/provider/store/privacy/accessibility/internal-testing and authorized Firebase deployment evidence remain deferred to Workflow 2 and must not be relabeled as passed.**

## Deployment rules

A ZIP is delivery, not deployment.

- frontend/PWA: StackBlitz/GitHub → Vercel
- Functions: Firebase Functions deploy
- Firestore rules/indexes only: use `scripts/deploy-firestore.sh` when no Function or Firebase-config change is present
- coupled Functions + Firestore: use `scripts/deploy-firebase-backend.sh`
- Storage rules: deploy `storage.rules`
- native: Expo CNG/native validation/build according to release-planner classification; generated native projects remain disposable outputs and legacy Capacitor sync is not a forward-repository workflow

Never release a frontend that depends on new Firebase endpoints/rules before the matching Firebase deployment succeeds. Deploy Firebase first for coupled releases.

Every Firebase-affecting handoff must include the full repo ZIP, exact script, resources deployed, frontend/native follow-up, and post-deploy verification. Use `docs/release/release-workflow.md` when deciding deployment scope.

## Validation

Run relevant tests and the strongest available release checks. Never claim a command passed unless it ran.

Normal migration validation must stay small and relevant:

```bash
npm run migration:phase1k:validate
```

Run heavier checks only when the touched scope requires them:

```bash
npm run web:build
npm run native:doctor
npm run native:prebuild:clean
npm run deployment:validate
npm run release:workflow:validate
npm --prefix functions test
npm run test:rules
```

Do not rerun a giant all-phase chain merely to make the harness green. Treat only real product, architecture, security, build/compile, data-contract or explicit master-plan failures as blockers. Phase 1M owns the comprehensive production cutover regression.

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


Phase 2J source checkpoint: native analytics/Crashlytics/notifications/consent is implemented; runtime/device/store evidence and Functions deployment remain deferred.


Phase 2K source checkpoint: native AdMob is integrated under consent + Premium gates; runtime/device/store privacy validation remains deferred.
