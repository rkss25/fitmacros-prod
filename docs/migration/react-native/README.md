# fitmacros React Native universal migration

This directory is the durable, repository-contained control plane for the approved migration to one universal Expo + React Native + React Native Web application.

The forward repository is now Expo-owned. Phase 1's forward web checkpoint is accepted for sequencing, while deferred native compile/launch evidence remains explicitly open. Phase 2A source/local validation is accepted for migration sequencing while formal EAS/native build-and-launch evidence remains deferred. Phase 2B is now active. Its first checkpoint registers the development Firebase native clients for `app.fitmacros.app.dev` inside the existing Firebase project and wires their client configuration only to the development Expo variant; native provider runtime remains pending.

## Read order for every migration session

1. `docs/dev-rule/development-session-rules.md`
2. `docs/migration/react-native/PHASE-1A-CLOSURE.md`
3. `docs/migration/react-native/PHASE-1B-FOUNDATION.md`
4. `docs/migration/react-native/PHASE-1C-BRAIN-DOMAIN.md`
5. `docs/migration/react-native/PHASE-1D-DATA-FIREBASE.md`
6. `docs/migration/react-native/PHASE-1E-DESIGN-SYSTEM.md`
7. `docs/migration/react-native/PHASE-1F-ROUTING.md`
8. `docs/migration/react-native/PHASE-1G-PUBLIC-WEB.md`
9. `docs/migration/react-native/PHASE-1H-AUTH-SESSION.md`
10. `docs/migration/react-native/PHASE-1I-PROTECTED-FEATURES.md`
11. `docs/migration/react-native/PHASE-1J-WEB-INTEGRATIONS.md`
12. `docs/migration/react-native/PHASE-1K-RELEASE-PIPELINE.md`
13. `docs/migration/react-native/PHASE-1L-NATIVE-COMPILE-GATE.md`
14. `docs/migration/react-native/PHASE-1M-CUTOVER.md`
15. `docs/migration/react-native/PHASE-2A-NATIVE-IDENTITY-BUILDS.md`
16. `docs/migration/react-native/PHASE-2B-NATIVE-AUTH-LINKS.md`
17. `docs/migration/react-native/STATUS.md`
18. `docs/migration/react-native/MASTER-PLAN.md`
19. `docs/migration/react-native/BASELINE-INVENTORY.md`
20. `docs/migration/react-native/ARCHITECTURE-DECISIONS.md`
21. `docs/migration/react-native/PARITY-MATRIX.md`
22. `docs/migration/react-native/RISK-REGISTER.md`
23. `docs/migration/react-native/VALIDATION-MATRIX.md`
24. `docs/migration/react-native/CHECKPOINTS.md`
25. `docs/migration/react-native/FOUNDATION-INTEGRATION-GATE.md` when historical internal foundation-gate evidence is relevant.
26. The docs and code owners relevant to the exact authorized master-plan phase/sub-checkpoint.

## Files

| File | Purpose |
| --- | --- |
| `PHASE-1A-CLOSURE.md` | Seven-item Phase 1A closure ledger, including the explicit 2026-09-05 user waiver of runtime screenshot item 4 and external safety gates. |
| `PHASE-1B-FOUNDATION.md` | Accepted real nine-item Phase 1B ledger, app-variant/Node/CNG contracts, explicit backup-recovery ownership-transfer exception, and closure evidence. |
| `PHASE-1C-BRAIN-DOMAIN.md` | Accepted seven-item Phase 1C Brain/domain typed-contract ledger and Workflow 1 validation evidence. |
| `PHASE-1D-DATA-FIREBASE.md` | Seven-item Phase 1D data/Firebase/environment abstraction ledger, native-provider interpretation, and focused acceptance gate. |
| `PHASE-1E-DESIGN-SYSTEM.md` | Seven-item Phase 1E typed design-token/universal-primitive ledger, platform input/composer boundaries, accessibility defaults, user sequencing acceptance and deferred formal gate. |
| `PHASE-1F-ROUTING.md` | Seven-item Phase 1F Expo Router/web route architecture ledger covering path parity, noindex, groups, article static params, web head, platform shells, deep-link intent and deferred formal gate. |
| `PHASE-1G-PUBLIC-WEB.md` | Eight-item Phase 1G public website/SEO/PWA ledger covering static content migration, metadata, root assets, Vercel headers/auth rewrite, service worker/update safety, crawler-visible HTML validation and user sequencing acceptance with formal validation deferred. |
| `PHASE-1H-AUTH-SESSION.md` | Six-item Phase 1H auth/session ledger covering current web providers/UIDs, shared web/native session state, startup/onboarding routing, platform-neutral auth UI, fail-closed native provider shell and Phase 2 native-provider deferral. |
| `PHASE-1I-PROTECTED-FEATURES.md` | Ten-item Phase 1I protected-feature ledger covering onboarding/profile, Today, History, Quick Log, Meals/auto-log, Insights/Projection, Premium, Notifications/More/account lifecycle, assisted entry and Admin/Wiki; records exact web parity ownership plus pending native compile evidence. |
| `PHASE-1J-WEB-INTEGRATIONS.md` | Six-item Phase 1J ledger covering Paddle, AdSense, Turnstile, GA4, Sentry/observability and browser-provider isolation, with Phase 1I sequencing acceptance and deferred formal Phase 1J gate recorded. |
| `PHASE-1K-RELEASE-PIPELINE.md` | Accepted Phase 1K Expo web/Vercel/release-planner/CNG packaging implementation and lightweight validation policy. |
| `PHASE-1L-NATIVE-COMPILE-GATE.md` | User-accepted Phase 1L native doctor, clean-CNG, iOS/Android compile, protected-route launch and evidence policy; pending real native compile/launch evidence is carried into the Phase 1 hard exit. |
| `PHASE-1M-CUTOVER.md` | Phase 1 cutover/hard-exit ledger retained for deferred evidence and historical control. |
| `PHASE-2A-NATIVE-IDENTITY-BUILDS.md` | Phase 2A ledger for native identities, variants, CNG/EAS build profiles, signing boundaries, runtimeVersion/update channels, and deferred external build evidence. |
| `PHASE-2B-NATIVE-AUTH-LINKS.md` | Active Phase 2B ledger for native Firebase client setup, provider activation, session bootstrap and canonical link work. |
| `LEGACY-RETIREMENT-MANIFEST.md` | Post-stability retirement inventory; intentionally blocked until Expo production cutover is explicitly approved and verified stable. |
| `MASTER-PLAN.md` | Machine-readable operational version of the approved migration plan. |
| `STATUS.md` | Single authoritative migration status ledger and next authorized checkpoint. |
| `BASELINE-INVENTORY.md` | Verified current routes, dependencies, backend/integration contracts, event/consent/ads/billing/PWA owners, and deferred baseline evidence. |
| `PARITY-MATRIX.md` | Current product inventory and migration parity ledger. |
| `ARCHITECTURE-DECISIONS.md` | Approved ADR-style migration decisions. |
| `RISK-REGISTER.md` | Migration risks, mitigations, warning signs, and phase ownership. |
| `VALIDATION-MATRIX.md` | Validation responsibilities by environment and current baseline evidence. |
| `CHECKPOINTS.md` | Checkpoint/source-of-truth protocol for every migration implementation. |
| `FOUNDATION-INTEGRATION-GATE.md` | Historical internal 1B.6 composed web/CNG/boundary gate retained as regression evidence; not a replacement for master-plan phase numbering. |
| `LEGACY-PORT-LEDGER.md` | Production React/Vite changes made after migration fork and their migration disposition. |
| `WEB-CUTOVER-CHECKLIST.md` | Phase 1 web/PWA production cutover gate. |
| `NATIVE-RELEASE-CHECKLIST.md` | Phase 2 iOS/Android release gate. |

The approved PDF remains the high-level architecture plan. These Markdown files are the primary machine-readable operational reference inside the repository. Exact product behavior must still be verified from the latest code and tests rather than inferred from documentation.
