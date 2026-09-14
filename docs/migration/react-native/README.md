# fitmacros React Native universal migration

## 2026-09-14 daytime completion handoff

The active office strategy is now **finish remaining React Native source implementation first, validate/configure later at home**. Start with `WORKFLOW1-REACT-NATIVE-COMPLETION-AUDIT-2026-09-14.md` and `CONTINUATION-PROMPT-WORKFLOW1-RN-COMPLETION-2026-09-14.md`. The accepted Stage 6 native compile evidence remains valid; install/launch, EAS, real-device, provider/store/privacy and authorized deployment gates remain deferred to Workflow 2.

Phase 2L is not permission to add speculative health/watch/background features. Audit actual RNFirebase offline/network-loss behavior and current native consumers first. Before Phase 2M, explicitly classify and close only required first-release native parity gaps, including the remaining pending native repository members and the stale native consent service status.


> **Current native migration checkpoint (2026-09-13):** Phase 2A-2K are source-implemented and the full cross-phase audit is complete. Stages 1-5 are green/understood. Stage 6 now has **real application compile PASS on both iOS and Android** from the disposable no-space validation workflow: exact iOS scheme `fitmacrosdev` builds successfully, and Android `:app:assembleDebug` completes after the exact `react-native-google-mobile-ads@16.3.4` compatibility pin. Android AVD `Medium_Phone` also boots as `emulator-5554`; APK install/route smoke and iOS simulator launch remain pending. EAS, real-device/provider/signing/link/store/performance/accessibility/privacy and authorized Firebase deployment evidence remain open. Phase 2L is still blocked.

This directory is the durable, repository-contained control plane for the approved migration to one universal Expo + React Native + React Native Web application.

The forward repository is Expo-owned. Phase 1's forward web checkpoint is accepted for sequencing. Phase 2A through Phase 2K now have source implementations: identity/build, auth/links, native shell, keyboard/forms/composers, virtualized lists, real-feature integration, motion/haptics, SVG charts, Expo Camera assisted entry, RevenueCat billing, native analytics/crash/notifications/consent, and AdMob. The full implementation audit confirms the source architecture is strong; dependency/web/type/CNG and Stage 5 backend evidence are green/understood, and Stage 6 now proves both real development application compile gates. iOS `fitmacrosdev` and Android `:app:assembleDebug` both pass in the no-space validation workflow; the Android `Medium_Phone` emulator has booted, while APK install/route smoke and the iOS simulator launch still remain pending. EAS, store/device/performance/accessibility/privacy and authorized Firebase deployment gates remain open. Validation must continue before Phase 2L.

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
17. `docs/migration/react-native/PHASE-2C-NATIVE-SHELL-NAVIGATION.md`
18. `docs/migration/react-native/PHASE-2D-KEYBOARD-FORMS-COMPOSERS.md`
19. `docs/migration/react-native/PHASE-2E-LISTS-SCROLLING-PERFORMANCE.md`
20. `docs/migration/react-native/PHASE-2A-2E-NATIVE-FEATURE-INTEGRATION-CORRECTIVE.md`
21. `docs/migration/react-native/PHASE-2F-NATIVE-ANIMATION-TOUCH-HAPTICS.md`
22. `docs/migration/react-native/PHASE-2G-NATIVE-CHARTS.md`
23. `docs/migration/react-native/PHASE-2H-NATIVE-CAMERA-SCANNER.md`
24. `docs/migration/react-native/PHASE-2I-NATIVE-BILLING.md`
25. `docs/migration/react-native/PHASE-2J-NATIVE-OBSERVABILITY-NOTIFICATIONS-CONSENT.md`
26. `docs/migration/react-native/PHASE-2K-NATIVE-ADMOB.md`
27. `docs/migration/react-native/FULL-IMPLEMENTATION-AUDIT-2026-09-13.md`
28. `docs/migration/react-native/POST-PHASE2K-VALIDATION-PLAN-2026-09-13.md`
29. `docs/migration/react-native/POST-PHASE2K-STAGE6-VALIDATION-AUDIT-2026-09-13.md`
30. `docs/migration/react-native/CONTINUATION-PROMPT-STAGE6-LAUNCH-2026-09-13.md`
31. `docs/migration/react-native/STATUS.md`
32. `docs/migration/react-native/MASTER-PLAN.md`
33. `docs/migration/react-native/BASELINE-INVENTORY.md`
34. `docs/migration/react-native/ARCHITECTURE-DECISIONS.md`
35. `docs/migration/react-native/PARITY-MATRIX.md`
36. `docs/migration/react-native/RISK-REGISTER.md`
37. `docs/migration/react-native/VALIDATION-MATRIX.md`
38. `docs/migration/react-native/CHECKPOINTS.md`
39. `docs/migration/react-native/FOUNDATION-INTEGRATION-GATE.md` when historical internal foundation-gate evidence is relevant.
40. The docs and code owners relevant to the exact authorized master-plan phase/sub-checkpoint.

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
| `PHASE-2B-NATIVE-AUTH-LINKS.md` | Phase 2B ledger for native Firebase client setup, provider activation, session bootstrap and canonical link work, with external signing/provider/device evidence still open. |
| `PHASE-2C-NATIVE-SHELL-NAVIGATION.md` | Phase 2C source ledger for protected native Stack-over-Tabs navigation, tab-state policy, back/safe-area ownership and protected return intent. |
| `PHASE-2D-KEYBOARD-FORMS-COMPOSERS.md` | Phase 2D source ledger for native keyboard/form semantics, keyboard-aware scrolling, gesture-driven composer presentation and platform date/time controls. |
| `PHASE-2E-LISTS-SCROLLING-PERFORMANCE.md` | Phase 2E source ledger for FlatList/SectionList ownership, one-screen-scroll architecture, grouped History sticky headers, conservative render profiles and deferred real-device profiling. |
| `PHASE-2A-2E-NATIVE-FEATURE-INTEGRATION-CORRECTIVE.md` | Corrective source ledger for real native route/data integration across the already-implemented Phase 2A–2E foundation, including authenticated native Function transport and deferred runtime evidence. |
| `PHASE-2F-NATIVE-ANIMATION-TOUCH-HAPTICS.md` | Phase 2F source ledger for native Reanimated press/composer motion, semantic haptics and reduced-motion ownership. |
| `PHASE-2G-NATIVE-CHARTS.md` | Phase 2G source ledger for shared chart presentation contracts, React Native SVG Today/Insights/Projection rendering, scrubbing/accessibility and deferred real-device performance proof. |
| `PHASE-2H-NATIVE-CAMERA-SCANNER.md` | Phase 2H source ledger for Expo Camera barcode/meal-photo assisted entry, native image preparation and authenticated scanner/image backend transport. |
| `PHASE-2I-NATIVE-BILLING.md` | Phase 2I source ledger for RevenueCat React Native purchase/restore, Firebase UID customer identity, exact catalog mapping and shared Firestore entitlement authority. |
| `PHASE-2J-NATIVE-OBSERVABILITY-NOTIFICATIONS-CONSENT.md` | Phase 2J source ledger for RNFirebase Analytics/Crashlytics, native consent, Expo Notifications and server-owned push lifecycle. |
| `PHASE-2K-NATIVE-ADMOB.md` | Phase 2K source ledger for AdMob, UMP, ATT and shared Premium/consent gating. |
| `FULL-IMPLEMENTATION-AUDIT-2026-09-13.md` | Cross-phase Phase 2A–2K code/source audit, rating, gaps and stop boundary. |
| `POST-PHASE2K-VALIDATION-PLAN-2026-09-13.md` | Staged dependency, test, CNG, web, Firebase, native, EAS, provider and device validation campaign required before Phase 2L. |
| `POST-PHASE2K-STAGE6-VALIDATION-AUDIT-2026-09-13.md` | Current Workflow 2 validation audit: Stage 5 backend PASS, iOS/Android compile PASS, Android emulator boot PASS, launch/EAS/device/external gates still pending. |
| `CONTINUATION-PROMPT-STAGE6-LAUNCH-2026-09-13.md` | Exact handoff prompt for the next session, preserving source-of-truth, no-space validation-copy workflow, current evidence and next launch-validation actions. |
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
