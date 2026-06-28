# fitmacros documentation map

This folder is intentionally lean. The current codebase is always the implementation source of truth; docs are here to guide development and validation, not to override verified code.

## Start here

| File | Purpose |
| --- | --- |
| `../README.md` | repo overview, commands, source-of-truth rules |
| `../CHANGELOG.md` | compact current change log |
| `../DELETIONS.md` | single deletion ledger |
| `dev-rule/development-session-rules.md` | rules for future AI/development sessions |
| `dev-rule/pwa-screen-finalization-and-native-mobile-plan.md` | current PWA/native phase status and route access matrix |
| `dev-rule/pwa-installability-and-offline-shell.md` | validator-backed PWA runtime, install, overlay, and mobile-shell contract |
| `dev-rule/capacitor-native-baseline.md` | Capacitor Phase 4 repo-side native shell setup and local iOS/Android commands |
| `dev-rule/auth-provider-foundation-hardening.md` | current auth-provider status and native-auth blocker |
| `dev-rule/firebase-operation-inventory.md` | Firebase/Auth entry-point inventory used by `npm run readiness:firebase-entrypoints` |
| `dev-rule/repo-baseline-cleanup.md` | current cleanup baseline and stale-file guardrail |
| `firebase/google-auth-redirect-domain.md` | Google auth popup/domain setup and retest guide |
| `brain/status.md` | current Product Intelligence/brain status summary |
| `redesign/status.md` | current redesign status |
| `redesign/redesign-standards.md` | active shared UI/redesign standards |

## Kept docs by folder

```text
docs/brain/status.md
docs/dev-rule/auth-provider-foundation-hardening.md
docs/dev-rule/development-session-rules.md
docs/dev-rule/firebase-operation-inventory.md
docs/dev-rule/pwa-installability-and-offline-shell.md
docs/dev-rule/pwa-screen-finalization-and-native-mobile-plan.md
docs/dev-rule/repo-baseline-cleanup.md
docs/firebase/email-link-auth-setup.md
docs/firebase/facebook-auth-setup.md
docs/firebase/google-auth-redirect-domain.md
docs/firebase/profile-photo-storage-cors-deferred.md
docs/redesign/redesign-standards.md
docs/redesign/status.md
```

## Removed docs

Historical phase reports, one-off audits, and old handoff documents were removed in the 2026-06-28 documentation cleanup. See `../DELETIONS.md` for the summary list.

## Rule for adding new docs

Add a new doc only when it will remain useful after the current session. Prefer updating one of the existing active docs over creating another one-off handoff report.
