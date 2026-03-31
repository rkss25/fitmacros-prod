# FitMacros — Documentation

This folder is the single source of truth for FitMacros development.
It lives inside the repo so it is always co-located with the code,
versioned in Git, and available to any collaborator or AI assistant
picking up the project.

---

## Folder structure

```
src/docs/
├── README.md                        ← this file (start here)
│
├── audit/
│   └── audit-report-march-2026.md  ← full engineering audit findings
│
├── plan/
│   └── production-roadmap.md       ← 6-phase plan to production-ready
│
├── sessions/
│   └── CHANGELOG.md                ← running log of every session change
│
├── architecture/
│   ├── overview.md                 ← stack, folder structure, key patterns
│   ├── auto-log.md                 ← auto-log system deep-dive
│   ├── firestore-rules.md          ← Firestore security rules spec
│   ├── stripe-firebase.md          ← Stripe + Firebase billing setup
│   ├── ads-configuration.md        ← AdSense configuration reference
│   └── typography-governance.md    ← typography system rules
│
└── operations/
    ├── stripe-runbook.md           ← Stripe operator quick-reference
    └── observability-runbook.md    ← observability + error reporting ops
```

---

## How to use this documentation

### Starting a new AI session

Paste this at the top of any new Claude conversation:

```
I'm continuing development on FitMacros.
Source of truth: src/docs/sessions/CHANGELOG.md (see latest entry)
Active phase: [e.g. Phase 1]
Repo as of last session: [date of last CHANGELOG entry]
Today I want to: [your goal]
```

That single paste gives the AI everything it needs to resume without
re-reading the full codebase.

### After each session

Add an entry to `src/docs/sessions/CHANGELOG.md` with:
- Date
- Phase + items completed
- Files changed (exact paths)
- Files added
- Files deleted
- Any decisions made
- What comes next

### Finding the right doc

| I want to know... | Go to... |
|---|---|
| What bugs exist and why | `audit/audit-report-march-2026.md` |
| What we're building next | `plan/production-roadmap.md` |
| What changed last session | `sessions/CHANGELOG.md` |
| How the codebase is structured | `architecture/overview.md` |
| How auto-log works | `architecture/auto-log.md` |
| How billing is wired | `architecture/stripe-firebase.md` |
| How security rules work | `architecture/firestore-rules.md` |
| How to manage Stripe | `operations/stripe-runbook.md` |
| How to check error logs | `operations/observability-runbook.md` |

---

## Project status

| Item | Status |
|---|---|
| Engineering audit | ✅ Complete — March 2026 |
| Production roadmap | ✅ Defined — 6 phases, 54 items |
| Phase 1 (critical fixes) | ✅ Complete |
| Phase 2 (UX & mobile) | ✅ Complete |
| Phase 3 (architecture) | 🔄 In progress |
| Phase 4 (performance) | ✅ Complete |
| Phase 5 (test coverage) | 🔲 Not started |
| Phase 6 (polish & wiring) | ✅ Complete |

*Update the status column as phases complete.*
