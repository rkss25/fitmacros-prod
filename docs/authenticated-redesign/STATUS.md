# Authenticated experience redesign — source handoff

2026-09-24 · Workflow 1 — Online Repo

The user authorized a new information architecture and shared React Native experience across web/PWA/iOS/Android, preserving existing capabilities and canonical logic. This source handoff replaces the earlier Today-only work-in-progress status. It is not a production or Phase 2M acceptance claim.

The accepted baseline is `fitmacros-public-design-integrated-2026-09-23-full-repo.zip`, SHA-256 `5d1f7737c1ff1819d49d1c67c789aa33d7ae0e1f0e46d9d247c5427db6123776`. The user confirmed its public deployment works. The older GitHub Desktop conversation is not the source of truth for this work.

## Implemented

One shared React Native shell, components, hierarchy and four-section navigation: Today, Food, Progress and You. The same constrained-width application is used on wide browsers and phones. Theme and accent preferences remain available. Canonical route URLs remain compatible.

Shared screens cover Today, Journal, food discovery/logging, saved meals and recurring schedules, Progress, planning/full scenario reports, profile/targets, Premium, notifications and feedback. Settings exposes appearance, consent, account deletion, sign-out, help/legal and existing permission-gated admin/wiki links. Scanner review and action surfaces are shared; hardware and service differences use platform adapters.

The existing public marketing, login/onboarding and administrative feature bodies retain their established boundaries. This work does not claim every administrative or pre-authentication page has been redesigned. Native Brain policy and provider support remain at the accepted baseline; browser-only functionality is not falsely presented as native provider readiness.

See HANDOFF.md for architecture, validation, limitations and continuation; CHANGE-INVENTORY.md records the source delta. Phase 2M and device/provider/store gates remain OPEN. No deployment, commit/push or production Firebase mutation was performed.
