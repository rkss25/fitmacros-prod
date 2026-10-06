# fitmacros engineering instructions

## Authority and current direction

The current repository state is the code source of truth. For direct GitHub work, pin latest `main` before reading or editing. For local GitHub-connected work, inspect the real working tree and live remote first. Approved published changes become the ongoing source of truth. Never replace newer work with an older commit, ZIP, local copy, candidate, or remembered implementation.

Modernization Preview is the current development priority and intended future presentation architecture. Modernization is React Native first and must be designed for desktop web, mobile web/PWA, iOS, and Android by default. This does not authorize production UI migration, native release, store submission, Firebase deployment, or provider-console changes.

Historical React Native migration ledgers, phases, evidence gates, Maestro flows, helper scripts, and migration-specific skills are retired.

## Canonical engineering policy

Read `docs/dev-rule/engineering-constitution.md` before implementation. It is canonical for shared ownership, semantic duplicate control, layering, cross-platform architecture, platform boundaries, evidence, and workflow selection.

## Repository agent skills

- Every implementation also follows `.agents/skills/fitmacros-incremental-delivery/SKILL.md`.
- **Workflow A — ChatGPT Direct GitHub:** `.agents/skills/github-direct-main-delivery/SKILL.md`.
- **Workflow B — Codex Local GitHub-Connected Repo:** `.agents/skills/github-connected-local-delivery/SKILL.md`.
- `.agents/skills/fitmacros-repository-delivery/SKILL.md` is only for exceptional packaging, recovery, cleanup, or handoff.

There are exactly two normal development workflows.

## Protected ownership

- `src/core/engine/**` owns Brain calculations.
- `src/domain/**` owns product rules and normalization.
- `src/data/**`, Firebase repositories/rules, and Functions own persistence, security, and privileged-server contracts.
- `src/platform/**` owns cross-platform capability contracts and provider adaptation.
- Expo Router owns routing. Generated `ios/` and `android/` output stays untracked.
- Preserve billing/entitlement, consent/privacy/ad eligibility, authentication, and saved-user-data behavior unless explicitly authorized.

## Engineering practice

Search before creating. Identify the semantic responsibility and canonical owner, extend or compose that owner when shared, and create a new owner only when genuinely different. Audit semantic duplication rather than filenames.

Prefer shared foundation and shared skeletons before screen-specific work. UI consumes product/view-model semantics and must not invent product rules. Provider SDK, DOM/MediaStream, device-permission, and native-module mechanics belong behind platform capabilities when they are not presentation responsibilities.

Make the smallest complete change. Prove deadness before deletion. Touched UI scope must remain accessible and should not introduce new console/runtime warning noise.

Do not force-push, destructively reset, rewrite history, or discard valid local/concurrent work. Do not publish without implementation authorization.

## Validation and delivery

Run relevant typecheck, tests, build, governance, architecture, repository-hygiene, and release validators. Runtime/deployment/device/provider/store claims require actual evidence; source checks alone do not establish them.

Update `CHANGELOG.md`, `DELETIONS.md`, and active documentation truthfully when their scope changes.
