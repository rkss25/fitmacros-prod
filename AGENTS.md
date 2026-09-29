# fitmacros agent instructions

## Product

This repository is fitmacros.

Always style the product name as `fitmacros`.

The forward project is now an Expo + React Native + React Native Web repository targeting Web/PWA, iOS, and Android. The former React + Vite + Capacitor application is retained only in the separately frozen rollback artifact documented at `docs/migration/react-native/LEGACY-ROLLBACK-REPOSITORY.md`; it is not forward runtime ownership.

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

## Development workflow

The canonical workflow definitions live in:

`docs/dev-rule/development-workflows.md`

Every session must identify and follow one of these exact workflows:

- `Workflow 1 — Online Repo`
- `Workflow 2 — Local Mac`
- `Workflow 3 — Direct Local Agent`

`Workflow 1 — Online Repo` is the normal/default fitmacros workflow unless the user explicitly indicates local/native work or direct local-agent work. For ordinary isolated web/Modernization Preview/UI work where ChatGPT has GitHub access, Workflow 1 uses the repo-local fast path in `.agents/skills/fitmacros-fast-github-delivery/SKILL.md`: resolve GitHub once, work/validate in one local scratch copy, then publish one clean commit and let the existing GitHub → Vercel integration deploy it. StackBlitz is a fallback/review surface, not a required implementation hop. Once the workflow is clear, do not ask the user to explain it again. A workflow may change between sessions.

Do not duplicate the full workflow definitions in other docs or skills. Do not add routine branches, tags, worktrees, clone steps, recovery procedures, packaging steps, or Git synchronization commands merely because a workflow is selected. Use Git synchronization only when there is a real synchronization problem. Workflows 1 and 2 require the AI to deliver the complete updated repository ZIP; Workflow 3 does not pretend a ZIP handoff occurred when a direct local agent modified the real local repository.

The workflow document controls development mechanics only. It does not redefine migration phases/gates, source-of-truth rules, validation, architecture, platform support, Firebase safety, or production ownership.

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

The active forward branch is:

`main`

Historical migration branches were retired from the remote branch list by explicit user choice on 2026-09-14. Do not recreate them merely for continuation work.

Phase 1B native ownership transfer is now protected by the explicit 2026-09-07 backup-recovery exception in `docs/migration/react-native/evidence/phase1b/native-ownership-backup-exception.json`. The checksum-pinned legacy baseline archive plus user-confirmed additional full legacy backups satisfy that completed checkpoint; future sessions must not reopen the Git-tag/branch recovery exercise unless new contradictory evidence appears.

Phase 1C and 1D remain accepted under their recorded Workflow 1 evidence. On 2026-09-08 the user accepted the Phase 1E–1J checkpoint after direct code audit and accumulated validation evidence, then accepted Phase 1K and subsequent Expo-forward migration sequencing. As of 2026-09-12, Phase 2B source implementation was accepted for sequencing with formal Phase 2A/2B native/external evidence still open. The user subsequently accepted Phase 2C/2D, Phase 2E plus the Phase 2A–2E real-feature corrective integration, Phase 2F, Phase 2H/2I, resumed Phase 2G, and then authorized/implemented Phase 2J and Phase 2K. **The post-Phase-2K campaign has green/understood dependency, source, focused-test, web/PWA, isolated CNG, backend and real native application compile evidence. iOS `fitmacrosdev` and Android `:app:assembleDebug` both compile successfully; the Android compatibility pin remains exactly `react-native-google-mobile-ads@16.3.4`. Android/iOS install-launch smoke, EAS, real-device/provider/store/privacy and authorized Firebase deployment evidence remain open. On 2026-09-14 the user explicitly switched daytime work to Workflow 1 and authorized remaining React Native source implementation to continue before those deferred native/runtime/configuration gates. This is a source-sequencing override only: Phase 2L must remain narrow and non-speculative, and Phase 2M cannot be marked passed until Workflow 2 evidence is actually gathered.** See `docs/migration/react-native/WORKFLOW1-REACT-NATIVE-COMPLETION-AUDIT-2026-09-14.md`, `CONTINUATION-PROMPT-WORKFLOW1-RN-COMPLETION-2026-09-14.md`, and the recorded Stage 6 validation docs. Keep validation evidence-driven and truthful; deferred checks remain pending rather than being relabeled as passes.

Do not force push, rewrite Git history, reset destructively, or perform destructive Git cleanup unless explicitly authorized and genuinely necessary.

## Production ownership

The forward repository is Expo production source. Expo Router owns application routing, Expo owns normal development/build/preview, and `vercel.json` publishes the Expo static `dist/` output. The retired Vite/Capacitor application must not be restored to the forward tree.

Preserve:

- `src/app/**` Expo Router ownership
- `src/features/protected/universal/AuthenticatedSessionRuntime.web.tsx` and `AuthenticatedWebShell.web.tsx`
- current Firebase/Brain/domain/data/billing/ads/consent behavior
- the independent public-page theme boundary
- the separately frozen legacy rollback artifact for emergency recovery

Do not reintroduce `src/main.jsx`, `src/legacy-app/**`, Vite application bootstrap/config, Capacitor runtime ownership, or a second application router.

## Native ownership

Phase 1B transferred native-project ownership to Expo CNG under the explicit user-approved backup-recovery exception. Root `ios/` and `android/` are no longer repository source; they are generated/ignored CNG outputs.

Persistent native configuration belongs in `app.config.ts`, Expo config/plugins and other durable config/module owners. Do not commit generated CNG roots or treat them as long-term source of truth. Run Prebuild only when the controlling task requires generated native projects, and keep production/native cutover separate from this ownership decision.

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


Phase 2J source checkpoint: native analytics/Crashlytics/notifications/consent is implemented; runtime/device/store evidence and Functions deployment remain deferred.


Phase 2K source checkpoint: native AdMob is integrated under consent + Premium gates; runtime/device/store privacy validation remains deferred.
