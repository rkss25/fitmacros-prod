# fitmacros

fitmacros is an Expo + React Native + React Native Web application. The current development priority is the isolated **Modernization Preview** on web/PWA. Production authenticated UI remains unchanged until the Preview is complete and explicitly approved.

## Current source of truth

For every development session, use this order:

1. the latest repository ZIP supplied by the user;
2. approved changes made after that ZIP in the current conversation;
3. current code and tests;
4. durable repository documentation.

Documentation must never override verified code.

## Native development status

Native iOS/Android development is intentionally **deferred** while the Modernization Preview is being finalized.

The current `.native.*`, Expo configuration, platform adapters, and native implementation files are retained as a frozen code baseline. Historical React Native migration phases, evidence, release-gate logs, phase validators, and native-specific test machinery were intentionally removed during the 2026-09-30 repository reset.

When native development resumes, perform a fresh code-based audit from the then-current repository. Do not reconstruct or rely on the retired Phase 1/Phase 2 migration history.

Generated `ios/` and `android/` roots remain ignored CNG outputs rather than repository source.

## Modernization Preview

The Preview is isolated under `src/modernization-preview/` and is entered through the dedicated `/modernization` route. It uses deterministic Preview state and must not write production user data, mutate Firebase state, change billing, or redefine Brain/domain calculations.

Primary Preview commands:

```bash
npm run dev
npm run modernization:preview:source:validate
npm run modernization:preview:test
npm run modernization:preview:validate
```

For web/PWA CanvasKit, `npm run dev` and `npm run expo:web` prepare `public/canvaskit.wasm` automatically. That file is generated and intentionally ignored by Git.

## Common development commands

```bash
npm ci
npm run dev
npm run test
npm run lint
npm run expo:typecheck
npm run validate
npm run web:build
npm run web:preview
npm run repo:zip-local
```

Useful focused checks:

```bash
npm run repo:hygiene:validate
npm run expo:assets:validate
npm run expo:forward:validate
npm run expo:routing:validate
npm run expo:web:source:validate
npm run expo:brain:validate
npm run pwa:validate
npm run seo:validate
npm run content:validate
npm run deployment:validate
```

## Repository workflow

The normal fitmacros workflow is:

```text
latest repo ZIP
→ AI works locally on that ZIP
→ AI returns a complete updated repo ZIP
→ user reviews it in StackBlitz
→ user commits/pushes from StackBlitz to GitHub main
→ GitHub main triggers Vercel
```

The AI should not use GitHub as the normal development workspace. StackBlitz hard-sync helpers are retained only for actual synchronization problems.

`npm run repo:zip-local` creates the full source handoff while excluding generated dependency/build/cache roots such as `node_modules`, `dist`, `.expo`, generated `ios/`/`android/`, and local caches. Repo-owned environment/configuration files and `.git` are preserved when present.

## Firebase

Firebase deployment remains explicit and separate from ordinary UI development:

```bash
npm run firebase:deploy:firestore
npm run firebase:deploy:backend
npm run firebase:deploy:full
npm run firebase:verify:backend
```

Do not deploy Firebase merely to make a source validation pass.

## Documentation

Start with:

```text
docs/README.md
docs/dev-rule/development-session-rules.md
docs/dev-rule/development-workflows.md
docs/architecture/modernization-preview-stage-a.md
docs/architecture/modernization-preview-mockup-coverage.md
```

`CHANGELOG.md` records current meaningful repository/product changes. `DELETIONS.md` records intentional removals and cleanup decisions.

## Active test policy

The active suite favors durable behavior over the outgoing authenticated UI implementation. Use:

```bash
npm test
npm run test:preview
npm run test:functions
npm run test:rules
npm run test:all
```

Modernization Preview is the active UI development target. Native implementation source remains frozen until native development resumes with a fresh code-based audit.
