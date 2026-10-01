---
name: fitmacros-incremental-delivery
description: Implement approved fitmacros repository changes safely and incrementally. Use for fitmacros code, UI, architecture, cleanup, and corrective work. Verify the actual current source, prefer shared owners, protect domain/Firebase/billing/Brain contracts, and use the direct-to-main candidate transaction when implementation is approved.
---

# fitmacros incremental delivery

This skill defines the fitmacros-specific implementation discipline. It complements `../github-direct-main-delivery/SKILL.md`.

## Source of truth

- When working through GitHub directly, the latest GitHub `main` SHA at the start of the delivery is the initial source of truth.
- Approved published changes become the new ongoing source of truth.
- Never replace newer approved work with an older ZIP, commit, implementation, or remembered version.
- Verify the actual code before concluding that functionality is present, missing, rolled back, or unsafe.

## Authorization and delivery mode

For this repository, when the user explicitly approves implementation with language such as `approved`, `go ahead`, or `proceed`, and does not request review-only, a branch, or a PR:

1. treat implementation as authorized
2. read and follow `../github-direct-main-delivery/SKILL.md`
3. deliver one consolidated non-force fast-forward commit directly to `main`

Do not create branches or PRs by default.

If the user asks to discuss, plan, audit, or review first, do not publish code until they approve implementation.

## Scope discipline

- Make the smallest complete change that solves the approved root cause.
- Do not mix unrelated cleanup, redesign, refactoring, or product changes into a small corrective.
- Do not opportunistically alter business logic.
- If a feature exists but is incomplete, complete it rather than deleting it unless removal is explicitly approved.
- Preserve all previously approved behavior unless the user explicitly changes it.

## Architecture ownership

Prefer shared ownership in this order:

1. shared primitives/tokens/styles
2. shared components/layout/navigation
3. domain/store/platform owner
4. screen-specific code only when no appropriate shared owner exists

For UI work, do not solve reusable visual behavior with screen-specific hacks.

Keep business/domain logic out of presentation components.

## Protected areas

Do not change these unless the approved request requires it:

- `src/core/engine/**` Brain calculations
- `src/domain/**`
- `src/data/**`
- `src/platform/**`
- Firebase Functions, rules, indexes, and persistence contracts
- billing and entitlement behavior
- consent/privacy/ad eligibility
- authentication semantics
- saved-user-data behavior

Modernization Preview work must remain isolated from production authenticated behavior until migration is explicitly approved.

Native work remains deferred unless explicitly reopened.

## Platform boundaries

Any real implementation must consider:

- web
- installed/mobile PWA
- iOS
- Android

Do not knowingly deliver a shared implementation that works only on one platform unless the user limits the scope.

When the issue is explicitly global web/PWA infrastructure, fix the shared web/PWA owner rather than masking it inside Modernization Preview.

## Validation strategy

Before publication:

- inspect real callers and ownership
- validate required new source state
- validate forbidden old source state is absent
- compare the exact candidate commit to the pinned base
- verify the changed-file list matches approved scope
- verify no unintended dependency/lockfile/generated-output churn
- update active source guards when an architectural decision must not regress
- update `CHANGELOG.md` and active docs when their authority changes

Use existing focused validators/tests when practical and available.

Do not create extra commits just to trigger builds.

If only source-level validation is available, say so. Runtime, PWA, native, Firebase, device, deployment, and store claims require their own evidence.

## Repository hygiene

- Do not track `node_modules`, `dist`, build output, caches, logs, or generated native directories.
- Do not remove assets/tests/dependencies merely because they look unused; prove deadness first.
- Do not force-push, reset, rebase, merge, switch branches, or discard work as part of the direct-main workflow.
- Do not modify lockfiles unless dependency state genuinely changes.
- Keep one approved delivery to one coherent commit whenever practical.

## Modernization Preview rules

While Modernization Preview is the active priority:

- use dummy/mock data only inside Preview
- do not write real user data from Preview
- do not change Firebase/billing/Brain behavior to satisfy Preview visuals
- prefer shared Preview foundations/components over per-screen styling
- preserve the always-available exit path back to Admin
- treat approved screenshots/mockups and explicit later corrections as visual source of truth
- later explicit user decisions supersede earlier design descriptions

## Response format after implementation

Report in this order:

### SECTION 1 — Current verified status
State the actual resulting source state and what was verified.

### SECTION 2 — Minimal safe implementation plan
Summarize the root cause and the architectural owner used.

### SECTION 3 — Delivery
Provide the exact `main` commit SHA and commit message. State whether runtime/deployment verification is pending.

### SECTION 4 — Change explanation
Explain changed files/owners, why they changed, how they integrate, and confirm unrelated protected areas were not modified.
