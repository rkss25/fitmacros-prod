# fitmacros documentation map

This folder is intentionally lean. The current codebase is always the implementation source of truth; docs guide development and validation, but they do not override verified code.

## Folder contract

| Folder | Purpose |
| --- | --- |
| `docs/dev-rule/` | evergreen development rules and durable standards only |
| `docs/updates/` | implementation status, phase notes, audit follow-ups, and current project work history |
| `docs/ads/` | AdSense display-ad rollout, runtime safety, account setup, crawler access, testing, and rollback notes |
| `docs/updates/brain/` | Product Intelligence / simulator / guidance engine notes |
| `docs/updates/firebase/` | Firebase setup, rules/functions/deployment notes, and Firebase operation inventory |
| `docs/updates/mobile/` | PWA, Capacitor, native iOS/Android, auth-provider, and mobile-shell status notes |
| `docs/updates/redesign/` | redesign status, redesign phase notes, and redesign implementation history |
| `src/features/wiki/wikiContent/` | static admin-only wiki content rendered by the protected `/wiki` app route; includes product, detailed CSS/UI token and variant documentation, calculations, engine logic, billing, Firebase data-model, shared documentation table, and admin documentation |

## Start here

| File | Purpose |
| --- | --- |
| `../README.md` | repo overview and commands |
| `../CHANGELOG.md` | compact current change log |
| `../DELETIONS.md` | single deletion / cleanup ledger |
| `dev-rule/development-session-rules.md` | rules for future AI/development sessions, office/home workflow, local native sync discipline, and durable UI/redesign standards |
| `updates/mobile/pwa-screen-finalization-and-native-mobile-plan.md` | current PWA/native phase status and route access matrix |
| `updates/mobile/pwa-installability-and-offline-shell.md` | validator-backed PWA runtime, install, overlay, and mobile-shell contract |
| `updates/mobile/capacitor-native-baseline.md` | Capacitor Phase 4 repo-side native shell setup and local iOS/Android commands |
| `updates/mobile/auth-provider-foundation-hardening.md` | current auth-provider status and native Google bridge notes |
| `updates/mobile/native-auth-provider-readiness.md` | provider-by-provider browser/iOS/Android auth readiness matrix |
| `updates/mobile/native-release-readiness.md` | native app release blockers, device QA, and store-readiness checklist |
| `updates/mobile/native-phase-0-1-foundation.md` | Native audit Phase 0/1 guardrails, local sync validation sequence, and release-safe boundaries |
| `updates/mobile/native-phase-2-auth-hardening.md` | Native Phase 2 Google auth startup hardening, iOS Firebase initialization, and provider release boundaries |
| `updates/mobile/native-phase-3-ui-shell-hardening.md` | Native Phase 3 shared UI shell, safe-area, keyboard, and mobile composer chrome hardening |
| `updates/mobile/native-phase-4-firebase-backend-compatibility.md` | Native Phase 4 Firebase/backend/native compatibility, Function origin policy, and deploy status |
| `updates/mobile/native-phase-5-billing-separation.md` | Native Phase 5 Paddle/RevenueCat billing provider separation, RevenueCat Test Store integration, and native billing validation boundaries |
| `updates/mobile/mobile-spacing-refinement.md` | Mobile spacing Phase 0–2 ownership for bottom navigation, scroll-content fade geometry, sticky-region rhythm, top-nav scroll-intent peek behavior, and shared borderless ad-slot surface |
| `updates/firebase/firebase-operation-inventory.md` | Firebase/Auth entry-point inventory used by `npm run readiness:firebase-entrypoints` |
| `updates/firebase/google-auth-redirect-domain.md` | Google auth popup/domain setup and retest guide |
| `updates/firebase/email-link-auth-setup.md` | email-link auth setup notes |
| `updates/firebase/facebook-auth-setup.md` | Facebook auth setup notes |
| `updates/firebase/profile-photo-storage-cors-deferred.md` | deferred Storage CORS follow-up |
| `updates/brain/status.md` | current Product Intelligence/brain status summary |
| `updates/redesign/status.md` | current redesign status |
| `../src/features/wiki/wikiContent/` | modular product-purpose, core science, calculation, engine/brain, route, detailed CSS/UI token/variant and wiki table/layout, billing, Firebase data-model, and admin content for the admin-only fitmacros Wiki screen |
| `ads/adsense-phased-implementation.md` | production-safe manual AdSense display AdSlot rollout, runtime gates, external account state, and post-approval checklist |
| `updates/adsense-site-review-status.md` | current AdSense site-review, Vercel env, Google CMP, and post-ready operational checklist |
| `updates/repo-baseline-cleanup.md` | current cleanup baseline and stale-file guardrail |

## Kept docs by folder

```text
docs/ads/adsense-phased-implementation.md
docs/dev-rule/development-session-rules.md
docs/updates/brain/status.md
docs/updates/firebase/email-link-auth-setup.md
docs/updates/firebase/facebook-auth-setup.md
docs/updates/firebase/firebase-operation-inventory.md
docs/updates/firebase/google-auth-redirect-domain.md
docs/updates/firebase/fitmacros-app-domain-migration.md
docs/updates/firebase/profile-photo-storage-cors-deferred.md
docs/updates/mobile/auth-provider-foundation-hardening.md
docs/updates/mobile/native-auth-provider-readiness.md
docs/updates/mobile/native-release-readiness.md
docs/updates/mobile/native-phase-0-1-foundation.md
docs/updates/mobile/native-phase-2-auth-hardening.md
docs/updates/mobile/native-phase-3-ui-shell-hardening.md
docs/updates/mobile/native-phase-4-firebase-backend-compatibility.md
docs/updates/mobile/native-phase-5-billing-separation.md
docs/updates/mobile/mobile-spacing-refinement.md
docs/updates/mobile/capacitor-native-baseline.md
docs/updates/mobile/pwa-installability-and-offline-shell.md
docs/updates/mobile/pwa-screen-finalization-and-native-mobile-plan.md
docs/updates/redesign/status.md
docs/updates/adsense-site-review-status.md
docs/updates/repo-baseline-cleanup.md
```

## Rule for adding new docs

Add a new doc only when it will remain useful after the current session. Prefer updating one of the existing active docs over creating another one-off handoff report.

Do not place implementation reports, phase notes, or current status files in `docs/dev-rule/`; that folder is reserved for durable rules and standards.
