# fitmacros documentation map

The current codebase is always the implementation source of truth. Documentation explains durable architecture, release requirements, and active operational status; archived phase notes are retained only for traceability.

## Durable documentation

| Path | Purpose |
| --- | --- |
| `dev-rule/development-workflows.md` | Canonical Workflow 1/2/3 definitions, StackBlitz sync helpers, and environment/handoff mechanics. |
| `dev-rule/development-session-rules.md` | Governing source-of-truth, implementation, delivery, validation, deployment, and safety rules; references the canonical workflow definitions. |
| `architecture/repository-structure.md` | Repository ownership boundaries and cleanup rules. |
| `architecture/modernization-preview-stage-a.md` | Stage A isolated Modernization Preview source boundary, shared foundation, validation state, and deferred production gaps. |
| `architecture/modernization-preview-mockup-coverage.md` | Approved mockup/state coverage, navigation triggers, shared-component ownership, and Preview-only interaction coverage. |
| `migration/react-native/PHASE-1A-CLOSURE.md` | Phase 1A seven-item closure ledger, immutable baseline evidence, and external safety gates. |
| `migration/react-native/PHASE-1B-FOUNDATION.md` | Real nine-item Phase 1B Expo foundation ledger, Git/CNG ownership-transfer gate, app variants, Node pin, and acceptance commands. |
| `migration/react-native/PHASE-1E-J-CODE-AUDIT.md` | Direct code-review record supporting the accepted Phase 1E–1J checkpoint and separating product findings from harness artifacts. |
| `migration/react-native/PHASE-1K-RELEASE-PIPELINE.md` | Phase 1K Expo web/Vercel/release-planner/CNG packaging implementation and validation policy. |
| `migration/react-native/PHASE-1L-NATIVE-COMPILE-GATE.md` | Accepted Phase 1L continuous native doctor/CNG/compile/launch gate; pending real native evidence carries into the Phase 1 hard exit. |
| `migration/react-native/PHASE-1M-CUTOVER.md` | Active Phase 1M parity, production-like preview, rollback rehearsal, explicit production approval and legacy-retirement gate. |
| `migration/react-native/MASTER-PLAN.md` | Machine-readable controlling architecture for the approved Expo + React Native universal migration. |
| `migration/react-native/CHECKPOINTS.md` | Migration checkpoint/source-of-truth protocol and handoff gates. |
| `release/prelaunch-checklist.md` | Web, Firebase, native, and store-release checklist. |
| `release/release-workflow.md` | Deployment decision workflow and release-planner usage. |
| `release/firebase-deployment.md` | Repo-owned Firebase deployment and backend verification workflow. |
| `ads/adsense-phased-implementation.md` | AdSense implementation and production rollout rules. |
| `../README.md` | Repo overview and commands. |
| `../CHANGELOG.md` | Recent active implementation history only. |
| `../DELETIONS.md` | Required deletion and cleanup ledger. |
| `../src/features/wiki/wikiContent/` | Admin-only product and implementation dictionary rendered at `/wiki`. |

## Active status documents

| Area | Current files |
| --- | --- |
| React Native universal migration | `migration/react-native/PHASE-1A-CLOSURE.md`, `migration/react-native/PHASE-1B-FOUNDATION.md`, `migration/react-native/STATUS.md`, `migration/react-native/MASTER-PLAN.md`, `migration/react-native/BASELINE-INVENTORY.md`, `migration/react-native/PARITY-MATRIX.md`, `migration/react-native/ARCHITECTURE-DECISIONS.md`, `migration/react-native/RISK-REGISTER.md`, `migration/react-native/VALIDATION-MATRIX.md`, and related checkpoint/cutover ledgers |
| Product Intelligence | `updates/brain/status.md`, `updates/brain/brain-v2-audit-2026-07-18.md`, `updates/brain/fitmacros-brain-v2-final-implementation-audit-2026-07-24.pdf`, `updates/brain/phase-7b-strategy-lifecycle.md`, `updates/brain/phase-7c-shared-strategy-presentation.md`, `updates/brain/phase-7d-final-hardening.md` |
| Redesign | `updates/redesign/status.md` |
| Firebase | `updates/firebase/firebase-operation-inventory.md`, provider setup notes, domain migration, and deferred Storage CORS follow-up |
| Native/mobile | `updates/mobile/native-release-readiness.md`, `updates/mobile/native-phase-0-1-foundation.md`, `updates/mobile/native-phase-5-billing-separation.md`, `updates/mobile/native-phase-6-release-readiness.md`, provider readiness, PWA/native plan, and validator-owned phase contracts |
| Ads | `updates/adsense-site-review-status.md` |
| Cleanup | `updates/repo-baseline-cleanup.md` |

Some native phase documents remain under `updates/mobile/` because current validation scripts read them as release contracts. Do not archive or rename those files without updating and running the corresponding validators in the same change.

## Archive

Historical implementation notes and older changelog entries live under `archive/`. Archived files are not current instructions and must not override verified code or active docs.

## Rule for adding documentation

Add a new document only when it will remain useful after the current session. Prefer updating an existing durable or active document. One-off implementation notes should be folded into the active changelog and then archived during a future approved cleanup pass.
