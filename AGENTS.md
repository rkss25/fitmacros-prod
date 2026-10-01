# fitmacros engineering instructions

## Authority and current direction

The current checked-out repository is the code source of truth. Approved changes become the ongoing source of truth. Never replace local work with an older commit, ZIP, or remote state.

Modernization Preview is the current development priority. The Expo / React Native implementation remains in the repository as a frozen code baseline; it is not an instruction to continue the historical migration or native development. Native work is deferred and must begin with a fresh audit of the then-current code.

Historical React Native migration ledgers, phases, evidence gates, Maestro flows, helper scripts, and migration-specific skills are retired. They are not active authority. Do not recreate them.

## Protected ownership

- `src/core/engine/**` owns Brain calculations. Do not duplicate or alter formulas for architectural work.
- `src/domain/**`, `src/data/**`, `src/platform/**`, and Firebase Functions own their respective product, persistence, platform, and privileged-server contracts.
- Expo Router owns routing. `app.config.ts`, Expo config/plugins, and platform-specific modules own durable native configuration; generated `ios/` and `android/` output stays untracked.
- Preserve Firebase data/security contracts, billing and entitlement rules, consent/privacy and ad eligibility, authentication semantics, and saved-user-data behavior unless the user explicitly authorizes a product change.

## Engineering practice

Inspect callers and ownership before editing. Make the smallest complete, behavior-preserving change in the correct shared owner. Consider web, PWA, iOS, and Android boundaries. Prefer behavior, contract, persistence, state-transition, and security tests over implementation-detail assertions.

Prove deadness before deletion with imports, dynamic/config consumers, scripts, runtime ownership, tests, and external contracts. Do not remove dependencies, platform files, assets, tests, or documentation solely because they appear unused.

Keep generated/dependency/build output untracked. Do not reset, rebase, force-push, pull, merge, switch branches, or discard local work unless the user explicitly asks. Local commits must be coherent and validated; do not push or deploy without explicit authorization.

## Validation and delivery

Use focused validation while changing code, then run the relevant typecheck, tests, build, architecture, repository-hygiene, and release validators. Claims about Firebase, deployment, native runtime, or store readiness require actual evidence; source checks alone do not establish them.

Update `CHANGELOG.md`, `DELETIONS.md`, and active documentation truthfully when their scope changes. Historical changelog/deletion entries remain historical evidence and need not be rewritten.
