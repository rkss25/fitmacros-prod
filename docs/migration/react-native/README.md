# fitmacros React Native universal migration

This directory is the durable, repository-contained control plane for the approved migration from the current React + Vite + Capacitor implementation to one universal Expo + React Native + React Native Web application.

The migration is incremental. The current React/Vite/Capacitor application remains the production and behavioral reference until an explicit web/PWA parity and cutover gate passes.

## Read order for every migration session

1. `docs/dev-rule/development-session-rules.md`
2. `docs/migration/react-native/PHASE-1A-CLOSURE.md`
3. `docs/migration/react-native/PHASE-1B-FOUNDATION.md`
4. `docs/migration/react-native/PHASE-1C-BRAIN-DOMAIN.md`
5. `docs/migration/react-native/PHASE-1D-DATA-FIREBASE.md`
7. `docs/migration/react-native/STATUS.md`
7. `docs/migration/react-native/MASTER-PLAN.md`
8. `docs/migration/react-native/BASELINE-INVENTORY.md`
9. `docs/migration/react-native/ARCHITECTURE-DECISIONS.md`
10. `docs/migration/react-native/PARITY-MATRIX.md`
11. `docs/migration/react-native/RISK-REGISTER.md`
12. `docs/migration/react-native/VALIDATION-MATRIX.md`
13. `docs/migration/react-native/CHECKPOINTS.md`
14. `docs/migration/react-native/FOUNDATION-INTEGRATION-GATE.md` when historical internal foundation-gate evidence is relevant.
15. The docs and code owners relevant to the exact authorized master-plan phase/sub-checkpoint.

## Files

| File | Purpose |
| --- | --- |
| `PHASE-1A-CLOSURE.md` | Seven-item Phase 1A closure ledger, including the explicit 2026-09-05 user waiver of runtime screenshot item 4 and external safety gates. |
| `PHASE-1B-FOUNDATION.md` | Accepted real nine-item Phase 1B ledger, app-variant/Node/CNG contracts, explicit backup-recovery ownership-transfer exception, and closure evidence. |
| `PHASE-1C-BRAIN-DOMAIN.md` | Accepted seven-item Phase 1C Brain/domain typed-contract ledger and Workflow 1 validation evidence. |
| `PHASE-1D-DATA-FIREBASE.md` | Seven-item Phase 1D data/Firebase/environment abstraction ledger, native-provider interpretation, and focused acceptance gate. |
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
