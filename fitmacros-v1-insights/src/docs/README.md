# FitMacros — Documentation

This folder is the single documentation source of truth for fitmacros.
All active engineering documentation should live under `src/docs/` so it
stays versioned with the code and easy to hand off between sessions.

---

## Folder structure

```text
src/docs/
├── README.md
├── audit/
│   └── audit-report-march-2026.md
├── plan/
│   └── production-roadmap.md
├── sessions/
│   └── CHANGELOG.md
├── architecture/
│   ├── overview.md
│   ├── analytics-system-g2.md
│   ├── auto-log.md
│   ├── consent-cookie-governance-g3.md
│   ├── firestore-rules.md
│   ├── manual-test-plan.md
│   ├── monetization-trust-model.md
│   ├── runtime-safeguards.md
│   ├── seo-routing-foundation-g1.md
│   ├── stripe-firebase.md
│   ├── typography-governance.md
│   └── web-caching-governance.md
└── operations/
    ├── observability-runbook.md
    └── stripe-runbook.md
```

---

## Canonical-doc rules

Use one canonical file per topic.

- Keep architecture docs in `src/docs/architecture/`
- Keep operator runbooks in `src/docs/operations/`
- Keep planning docs in `src/docs/plan/`
- Keep session history in `src/docs/sessions/`
- Do not leave active engineering docs at repo root
- If two docs cover the same topic, keep one canonical file and delete or archive the duplicate

---

## How to use this documentation

### Starting a new AI session

Use `src/docs/sessions/CHANGELOG.md` first, then read only the docs
needed for the task at hand.

Suggested starter prompt:

```text
I'm continuing fitmacros development.
Source of truth: the uploaded repo plus src/docs/sessions/CHANGELOG.md.
Please verify the current implementation before proposing changes.
Today I want to work on: [goal].
```

### After each implementation session

Update `src/docs/sessions/CHANGELOG.md` with:

- date
- phase / workstream
- exact files changed
- exact files added
- exact files deleted
- key decisions
- what comes next

### Finding the right doc

| I want to know... | Go to... |
|---|---|
| What changed recently | `src/docs/sessions/CHANGELOG.md` |
| The overall app structure | `src/docs/architecture/overview.md` |
| Analytics event strategy | `src/docs/architecture/analytics-system-g2.md` |
| Auto-log behavior | `src/docs/architecture/auto-log.md` |
| Billing architecture | `src/docs/architecture/stripe-firebase.md` |
| Firestore rules contract | `src/docs/architecture/firestore-rules.md` |
| Stripe operator steps | `src/docs/operations/stripe-runbook.md` |
| Observability operator steps | `src/docs/operations/observability-runbook.md` |
| Audit findings | `src/docs/audit/audit-report-march-2026.md` |
| Production roadmap | `src/docs/plan/production-roadmap.md` |

---

## Notes

- `src/docs/` is the documentation hub.
- Generated reports should not live long-term at repo root.
- Keep docs names stable so future handoffs stay predictable.
