# fitmacros release workflow

Use this guide to decide what must be deployed after a repo change. A ZIP handoff is not a deployment, and frontend/backend releases must not be uncoupled when the frontend depends on new Firebase behavior.

## Release planner

Run the release planner before answering deployment-scope questions or preparing a handoff from a known change list:

```bash
npm run release:plan -- <changed-file-1> <changed-file-2>
```

From a git checkout:

```bash
npm run release:plan -- --git
```

From a pasted or generated file list:

```bash
git diff --name-only HEAD | npm run release:plan -- --stdin
```

The planner classifies changed paths into Firebase, frontend/PWA, native, dependency, scripts, docs, and env buckets. It prints the required deployment family and the follow-up validation commands.

## Deployment decisions

### Firebase CLI setup

Before local or Cloud Shell Firebase deployment, install or update the repo-validated standalone CLI:

```bash
bash scripts/setup-firebase-cli.sh
```

The repo pins Node `22.23.1` in `.nvmrc`, and deployment scripts activate that exact patch through `scripts/activate-node-22.sh`. Firestore rules validation uses `npm run test:rules`; the repo-owned runner explicitly keeps Vitest on that pinned Node binary even when the standalone Firebase CLI embeds another runtime.

### Firestore-only deploy

Required when only `firestore.rules` and/or `firebase.indexes.json` changed, with no Function, Firebase config, or Storage-rule change.

```bash
bash scripts/deploy-firestore.sh fitmacros-219b1
```

This script runs emulator tests first and never touches Firebase Functions.

### Firebase backend deploy

Required when any of these change:

- `functions/**`
- `firebase.json`
- `.firebaserc`
- `functions/.env` or Functions allowlist/runtime config used by deployed Functions

Command:

```bash
bash scripts/deploy-firebase-backend.sh fitmacros-219b1
```

### Full Firebase deploy

Required when Storage rules changed, or when the user explicitly asks for a full Firebase deployment.

Command:

```bash
bash scripts/deploy-firebase-full.sh fitmacros-219b1
```

### Frontend deploy

Required when `src/**`, `public/**`, `index.html`, app dependencies, Vite/build configuration, public metadata, ads runtime, PWA assets, or user-visible docs in the deployed app changed.

Office workflow remains:

```text
ChatGPT full repo ZIP → StackBlitz GitHub-backed project → GitHub → Vercel frontend deploy
```

Deploy Firebase first when the frontend depends on new Functions, rules, indexes, Storage rules, or backend allowlist behavior.

### Native sync

Required before iOS/Android testing when frontend bundle code, shared CSS, Capacitor config, native helper code, native platform files, dependencies, or native assets changed.

Home workflow remains:

```bash
ZIP="$HOME/Downloads/<latest-full-repo>.zip"
LOCAL_REPO="$HOME/myFiles/Micro SaaS/fitmacros/Local Native/fitmacros"
unzip -p "$ZIP" scripts/sync-local-native-repo-from-zip.sh > /tmp/fitmacros-sync-local-native-repo.sh
chmod +x /tmp/fitmacros-sync-local-native-repo.sh
FITMACROS_LOCAL_REPO="$LOCAL_REPO" FITMACROS_OPEN_PLATFORM=both /tmp/fitmacros-sync-local-native-repo.sh "$ZIP"
cd "$LOCAL_REPO"
```

## Release validation

Before handoff, run the strongest relevant gate:

```bash
npm run release:validate
```

For deployment workflow-only changes, also run:

```bash
npm run deployment:validate
npm run release:workflow:validate
```

Every deploy containing Firestore rules must pass `npm run test:rules` first. Backend/full deployments also run Functions tests and backend verification automatically. Manual backend verification remains:

```bash
bash scripts/verify-firebase-backend.sh fitmacros-219b1

The verifier checks production web plus iOS/Android Capacitor origins (`https://fitmacros.app`, `capacitor://localhost`, and `https://localhost`) unless `FITMACROS_VERIFY_ORIGIN` explicitly narrows the check.
```

## Handoff rule

Every implementation handoff must explicitly state:

- Firebase deploy: Yes/No
- Vercel frontend deploy: Yes/No
- Native Capacitor sync: Yes/No
- exact script/command when deployment is required
- what validation ran and what could not run


## Universal migration web preview — Phase 1B.3

During the mixed-runtime migration, the normal frontend-deploy section above continues to describe the live React/Vite production application. Phase 1B.3 does **not** authorize replacing it.

- active production configuration remains `vercel.json` and the Vite build.
- `vercel.expo-preview.json` is a migration-only candidate for validating Expo static output with `npm run expo:web:build` and `dist/`.
- the candidate preserves the current security/CSP header contract and Firebase auth-helper rewrite but deliberately omits Vite-specific static-file rewrites and SPA fallback behavior.
- do not point `fitmacros.app` at the Expo output until the later parity/cutover gate is explicitly approved.
- production fixes to headers/rewrites made during the migration must be reconciled into the Expo candidate before cutover.

A Phase 1B.3 source-only checkpoint therefore requires **no Vercel production deployment**. A non-production preview may be used later for evidence, but it does not change the production architecture.
