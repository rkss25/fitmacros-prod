# fitmacros

fitmacros is a macro-focused nutrition tracking web app built with React, Vite, Firebase, Zustand, Recharts, and CSS Modules. The product is moving from a readiness/cleanup phase into a reference-led UI redesign, with the uploaded repository treated as the source of truth for every development session.

## Current source of truth

Use these files first when continuing development. The old `src/docs/` tree has already been migrated out of source code and root `docs/` is now the active documentation hub:

```text
README.md
docs/current-state/fitmacros_current_state_audit.md
docs/current-state/fitmacros_project_status.md
DELETIONS.md
CHANGELOG.md
```

Older documentation under `docs/` is historical until it is reviewed and migrated into root `docs/`. Do not treat `docs/` as the current active documentation hub.

## Active workstream

The active workstream is repo cleanup and current-state documentation, followed by a reference-led UI redesign. Previous isolated typography/token initiatives are paused except where they support the new redesign system.

## Common commands

```bash
npm install
npm run dev
npm run test
npm run lint
npm run build
```

Focused readiness checks:

```bash
node ./scripts/check-generated-artifacts.mjs
node ./scripts/check-style-ownership.mjs
node ./scripts/check-typography-guardrails.mjs
node ./scripts/check-typography-contrast.mjs
```

## Documentation map

```text
docs/current-state/
  fitmacros_current_state_audit.md
  fitmacros_project_status.md

docs/readiness/
  fitmacros_audit_checklist_v2.md

DELETIONS.md
  Consolidated deletion ledger for files intentionally removed or expected absent.

CHANGELOG.md
  Root session/change summary after the documentation reset.
```

## Cleanup rule

Do not delete files only because they look old. Verify current source references first. When files are deleted, append them to `DELETIONS.md` with the package name, reason, replacement owner, and validation notes.

## Redesign rule

Do not start broad UI redesign before the current-state docs are accepted. The redesign should be implemented in small packages, starting with shared foundations and onboarding, then authenticated screens, then public pages.

## Do not touch without explicit approval

- Business logic
- Firebase schemas/rules/functions behavior
- Auth flow
- Billing/subscription behavior
- Analytics events
- Auto-log logic
- Projection math
- Dashboard calculations
- Routing behavior
- User data models
- Tests, unless required by structural cleanup or a verified behavior change
