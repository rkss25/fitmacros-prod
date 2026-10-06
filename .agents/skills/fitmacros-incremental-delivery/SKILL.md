---
name: fitmacros-incremental-delivery
description: Implement approved fitmacros repository changes safely and incrementally. Verify current source, follow the engineering constitution, prefer canonical shared owners, protect product contracts, and use one of the two normal Git workflows.
---

# fitmacros incremental delivery

Read `docs/dev-rule/engineering-constitution.md` first.

## Source of truth

- Verify actual current code before concluding functionality is present, missing, rolled back, duplicated, or unsafe.
- Workflow A pins latest GitHub `main`.
- Workflow B inspects the real local working tree and live `origin/main`.
- Approved published changes become the new source of truth.
- Never replace newer work with an older ZIP, commit, candidate, or remembered version.

## Authorization and workflow selection

If the user asks to discuss, plan, audit, or review first, do not publish implementation until approved.

Once approved, use exactly one normal workflow:

- **Workflow A — ChatGPT Direct GitHub:** `../github-direct-main-delivery/SKILL.md`
- **Workflow B — Codex Local GitHub-Connected Repo:** `../github-connected-local-delivery/SKILL.md`

Do not create a third normal workflow for StackBlitz, ZIP packaging, Xcode, Android Studio, Firebase Cloud Shell, provider consoles, or other tools.

## Scope and ownership

Make the smallest complete change. Do not mix unrelated cleanup, redesign, refactoring, or product changes.

Before creating anything: search for the responsibility and consumers, identify the canonical owner, extend or compose it when the responsibility is the same, and create a new owner only when genuinely different.

Audit semantic duplication, not filenames. Prefer one shared skeleton with configurable slots, variants, and data over parallel implementations.

UI consumes product/domain semantics; it must not invent Brain scoring, guidance, projection, entitlement, billing, auth, persistence, or other business behavior.

## Protected areas

Do not change unless approved scope requires it: `src/core/engine/**`, `src/domain/**`, `src/data/**`, `src/platform/**`, Firebase contracts, billing/entitlement, consent/privacy/ad eligibility, authentication, and saved-user-data behavior.

Modernization Preview remains isolated from production writes/side effects until production migration is explicitly approved.

## React Native-first platform boundaries

Modernization is React Native first. Shared implementation must consider desktop web, mobile web/PWA, iOS, and Android.

Provider SDKs, browser DOM/MediaStream APIs, device permissions, and native-module lifecycle belong behind platform capability boundaries when they are not presentation responsibilities.

Generated `ios/` and `android/` roots remain untracked build output.

## Validation and hygiene

Validate required new state, forbidden old state, changed-file scope, dependency/lockfile/generated-output churn, and relevant guards/docs.

Source checks prove source state only. Browser/PWA, iOS/Android, Firebase, device, deployment, provider, and store claims require their own evidence.

Touched UI scope must not introduce avoidable accessibility or console/runtime warning regressions. Prove deadness before deletion. Do not force-push, destructively reset, rewrite history, or discard valid local/concurrent work.
