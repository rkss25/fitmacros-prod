# fitmacros agent instructions

## Product

This repository is fitmacros.

Always style the product name as `fitmacros`.

The project is undergoing a controlled migration from React + Vite + Capacitor to one universal Expo + React Native + React Native Web repository targeting Web/PWA, iOS, and Android.

This migration is not permission to redesign product behavior unless the user explicitly approves a redesign.

## Source of truth

For code:

1. The current checked-out repository is the code source of truth.
2. Approved changes become the ongoing source of truth.
3. Never replace newer work with older commits, ZIPs, assumptions, or prior AI implementations.

For migration sequencing:

1. The ORIGINAL Universal React Native Migration Master Plan is authoritative.
2. `docs/migration/react-native/MASTER-PLAN.md` and related repository docs operationalize that plan.
3. Repository documentation must never silently redefine master-plan phases, requirements, gates, sequencing, or ownership.
4. If repository documentation conflicts with the controlling migration plan, STOP and report the discrepancy before changing migration sequencing.

Historical labels such as `1B.1` through `1B.6` are internal implementation checkpoints, not controlling master-plan phase numbers.

## Mandatory reading

Before migration work, inspect the files relevant to the requested task, beginning with:

- `docs/dev-rule/development-session-rules.md`
- `docs/migration/react-native/MASTER-PLAN.md`
- `docs/migration/react-native/STATUS.md`
- `docs/migration/react-native/CHECKPOINTS.md`
- `docs/migration/react-native/VALIDATION-MATRIX.md`
- `docs/migration/react-native/PARITY-MATRIX.md`
- `docs/migration/react-native/ARCHITECTURE-DECISIONS.md`
- `docs/migration/react-native/RISK-REGISTER.md`
- `docs/migration/react-native/BASELINE-INVENTORY.md`
- `docs/migration/react-native/README.md`
- `docs/architecture/repository-structure.md`
- `README.md`
- `CHANGELOG.md`
- `DELETIONS.md`
- `package.json`

Read additional phase/evidence documents only when relevant to the current task.

Do not reread the entire repository documentation set for every small task when the required scope is already clear.

## Migration sequencing

Never invent, rename, skip, or reorder master-plan phases.

Before declaring a master-plan phase complete:

1. identify every controlling numbered requirement;
2. verify each against actual code/evidence;
3. run the required validation;
4. verify its gate;
5. update evidence/documentation truthfully.

Later-phase implementation that already exists must be preserved and described as `pre-existing groundwork` until that phase is formally audited.

Never automatically continue into the next master-plan phase.

## Current migration safety

The active migration branch is:

`migration/react-native-universal`

Recovery references include:

- `pre-rn-migration-2026-09-03`
- `legacy/react-vite-production`

Do not move, delete, force-update, or rewrite these recovery references.

Do not force push, rewrite Git history, reset destructively, or perform destructive Git cleanup unless explicitly authorized.

## Production ownership

The existing React/Vite/Capacitor application remains the production/reference implementation until explicit migration cutover.

Preserve:

- `src/main.jsx`
- `src/legacy-app/**`
- existing production web/PWA behavior
- current Firebase production behavior
- current Vercel production ownership

Do not switch production ownership to Expo prematurely.

## Native ownership

Committed root `ios/` and `android/` currently represent legacy/native migration state.

Never delete, overwrite, regenerate, or run Expo Prebuild over committed native roots unless the active master-plan requirement explicitly authorizes the ownership transfer and all required recovery gates have been proven.

Generated Expo native projects are not automatically source of truth.

## Architecture

Canonical Brain:

`src/core/engine/**`

Do not duplicate, rewrite, or alter Brain formulas to solve migration architecture problems.

Platform differences belong behind appropriate shared boundaries such as:

- `src/platform/**`
- `src/data/**`
- `.web.*`
- `.native.*`
- `.ios.*`
- `.android.*`

Business logic must not be duplicated per platform.

Do not move privileged Firebase Functions behavior into client/UI layers.

## Implementation style

Prefer:

- smallest complete change;
- shared-component/shared-adapter solutions;
- reviewable scope;
- minimal regression risk;
- architecture-correct ownership;
- focused validation while debugging;
- full gates only at formal acceptance points.

Do not:

- opportunistically refactor unrelated areas;
- upgrade dependencies without a demonstrated requirement;
- remove existing intended features;
- weaken tests to make a gate pass;
- claim validation that was not actually performed.

Known dependency warnings must not be “fixed” merely for cleanliness unless they become demonstrated blockers.

## Platform quality

Changes must consider:

- Web
- PWA
- iOS
- Android

Do not accept new console, accessibility, TypeScript, native-runtime, or lint noise in touched scope.

Native validation claims require actual simulator/device/local native build/EAS evidence as appropriate.

## Documentation

Every accepted migration implementation must update the relevant durable migration documentation and `CHANGELOG.md`.

Documentation must describe actual truth.

Never write `Phase X complete` unless every controlling requirement and gate has been satisfied.

## Agent behavior

For significant work:

1. inspect the current implementation;
2. state the verified current state;
3. identify the exact requirement being addressed;
4. propose the smallest safe plan;
5. implement only the authorized scope;
6. validate it;
7. summarize changed files and evidence;
8. stop at the authorized boundary.

When working in parallel, agents must use isolated Codex worktrees/tasks and must not make overlapping edits unless explicitly coordinated.

Never silently continue into unrelated work.
