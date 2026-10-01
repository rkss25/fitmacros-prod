# fitmacros engineering instructions

## Authority and current direction

The current checked-out repository is the code source of truth. When working directly through GitHub, pin the latest `main` SHA at the start of the delivery and treat that exact commit as the source of truth. Approved published changes become the ongoing source of truth. Never replace newer work with an older commit, ZIP, local copy, candidate, or remembered implementation.

Modernization Preview is the current development priority. The Expo / React Native implementation remains in the repository as a frozen code baseline; it is not an instruction to continue the historical migration or native development. Native work is deferred and must begin with a fresh audit of the then-current code.

Historical React Native migration ledgers, phases, evidence gates, Maestro flows, helper scripts, and migration-specific skills are retired. They are not active authority. Do not recreate them.

## Repository agent skills

Repository skills live under `.agents/skills/**/SKILL.md`.

- For every fitmacros implementation, read and follow `.agents/skills/fitmacros-incremental-delivery/SKILL.md`.
- When implementation is approved and the user has not requested a branch, pull request, or review-only handoff, also read and follow `.agents/skills/github-direct-main-delivery/SKILL.md`.
- The direct-main skill uses an atomic candidate workflow: pin current `main`, build complete-file blobs and one detached candidate commit, validate that exact candidate, re-check `main` for concurrent changes, then fast-forward `main` once.
- Do not mutate `main` file-by-file or create extra commits only to trigger builds.
- These skills do not override protected ownership, validation-evidence requirements, or explicit user instructions.

## Protected ownership

- `src/core/engine/**` owns Brain calculations. Do not duplicate or alter formulas for architectural work.
- `src/domain/**`, `src/data/**`, `src/platform/**`, and Firebase Functions own their respective product, persistence, platform, and privileged-server contracts.
- Expo Router owns routing. `app.config.ts`, Expo config/plugins, and platform-specific modules own durable native configuration; generated `ios/` and `android/` output stays untracked.
- Preserve Firebase data/security contracts, billing and entitlement rules, consent/privacy and ad eligibility, authentication semantics, and saved-user-data behavior unless the user explicitly authorizes a product change.

## Engineering practice

Inspect callers and ownership before editing. Make the smallest complete, behavior-preserving change in the correct shared owner. Consider web, PWA, iOS, and Android boundaries. Prefer behavior, contract, persistence, state-transition, and security tests over implementation-detail assertions.

Prove deadness before deletion with imports, dynamic/config consumers, scripts, runtime ownership, tests, and external contracts. Do not remove dependencies, platform files, assets, tests, or documentation solely because they appear unused.

Keep generated/dependency/build output untracked. Do not reset, rebase, force-push, pull, merge, switch branches, or discard local work unless the user explicitly asks. Direct GitHub deliveries must use one coherent detached candidate commit and a single non-force fast-forward of `main` after validation and a final concurrency check. Do not publish repository changes without implementation authorization.

## Validation and delivery

Use focused validation while changing code, then run the relevant typecheck, tests, build, architecture, repository-hygiene, and release validators. Claims about Firebase, deployment, native runtime, or store readiness require actual evidence; source checks alone do not establish them.

Update `CHANGELOG.md`, `DELETIONS.md`, and active documentation truthfully when their scope changes. Historical changelog/deletion entries remain historical evidence and need not be rewritten.
