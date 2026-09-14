# Continuation prompt — validate the accepted Phase 2A–2K checkpoint before further development

> **Superseded handoff:** use `CONTINUATION-PROMPT-STAGE6-LAUNCH-2026-09-13.md` for the next session. This file is retained as historical context only.

Continue the existing fitmacros Universal React Native migration.

This is a continuation of an in-progress migration. Do not restart, redesign from scratch, reconstruct work from older repositories, or roll back approved work.

## Initial source of truth

Use the latest attached full repository ZIP from the 2026-09-13 full implementation audit delivery. Inspect the repository itself first. The continuation prompt is context only; actual code controls implementation truth.

## Migration authority

The ORIGINAL Universal React Native Migration Master Plan dated 2026-09-03 remains controlling for phase definitions, architecture, sequencing and gates. Repository docs operationalize the plan but do not silently redefine it. Later explicit user sequencing decisions remain valid where recorded.

## Current accepted sequencing state

Phase 2A through Phase 2K source implementations have been accepted for migration sequencing. This does **not** mean their formal runtime/native/external gates passed.

A full source audit on 2026-09-13 rated the current implementation **8.8/10** and confirmed:

- Expo + React Native + React Native Web is the forward architecture.
- Expo Router is routing authority.
- CNG owns generated native projects; root `ios/` / `android/` are not source.
- Vite/Capacitor/`src/legacy-app` are not forward runtime owners.
- core native routes use real React Native feature screens.
- Phase 2C–2K native navigation/forms/lists/motion/charts/camera/RevenueCat/analytics/crash/notifications/consent/AdMob source integration exists.
- `npm run migration:phase2a2k:source:validate` passed in the audit environment.

## Critical stop boundary

**Do not begin Phase 2L yet.**

The next session must focus on validating the accumulated Phase 2A–2K checkpoint because substantial progress has now been made and deferred validation debt must be resolved before further development.

Read first:

1. root `AGENTS.md`
2. `docs/dev-rule/development-session-rules.md`
3. `docs/dev-rule/development-workflows.md`
4. `.agents/skills/fitmacros-handoff-delivery/SKILL.md`
5. `.agents/skills/fitmacros-migration-control/SKILL.md`
6. `.agents/skills/fitmacros-validation-evidence/SKILL.md`
7. `.agents/skills/fitmacros-git-native-safety/SKILL.md` where relevant
8. `.agents/skills/fitmacros-expo-native/SKILL.md`
9. `docs/migration/react-native/FULL-IMPLEMENTATION-AUDIT-2026-09-13.md`
10. `docs/migration/react-native/POST-PHASE2K-VALIDATION-PLAN-2026-09-13.md`
11. `docs/migration/react-native/STATUS.md`
12. `docs/migration/react-native/CHECKPOINTS.md`
13. `docs/migration/react-native/VALIDATION-MATRIX.md`
14. `docs/migration/react-native/NATIVE-RELEASE-CHECKLIST.md`
15. `package.json`

## Highest-priority validation issue

The root `package-lock.json` intentionally predates the accumulated native dependency set. The audit found **21 declared runtime dependencies missing from the root lockfile top-level dependency map**. Do not delete accepted dependencies to make the old lockfile agree.

In Workflow 1 / StackBlitz, begin with:

```bash
npm install --registry=https://registry.npmjs.org
npm ci --registry=https://registry.npmjs.org
npm --prefix functions ci --registry=https://registry.npmjs.org
```

Then run the staged validation plan in `POST-PHASE2K-VALIDATION-PLAN-2026-09-13.md`, including at minimum:

```bash
npm run migration:phase2a2k:source:validate
npm run migration:phase2a2k:validate
npm run expo:variants:validate
npm run native:doctor
npm run native:prebuild:development
npm run web:build
npm --prefix functions test
npm run test:rules
```

Do not weaken strict TypeScript or validators. Classify external/network failures separately from repository defects.

## Native validation after StackBlitz

When the user moves to Workflow 2 / Mac, use the exact reconciled repository state and perform current iOS/Android compile + launch and EAS development build evidence. Do not claim native proof from StackBlitz.

## External/deployment gates that remain open

Keep these truthfully pending until proven:

- Android signing SHA-1/Google OAuth and SHA-256 App Links values;
- Apple provider/Team ID/associated-domain configuration;
- preview/production Firebase native registrations;
- deployed AASA / `assetlinks.json`;
- pending Firebase Functions deployment and post-deploy smoke;
- real RevenueCat store products/keys/purchase/restore/webhook evidence;
- Expo push project/credential/device delivery evidence;
- Crashlytics/Analytics native delivery under consent;
- AdMob real App IDs/unit IDs, UMP, ATT/IDFA, test devices and store privacy checks;
- real-device navigation/keyboard/list/motion/chart/camera/accessibility/performance QA;
- TestFlight/Play internal testing.

Deployment is not authorized merely by this prompt. Ask for explicit authorization before Firebase deployment, store submission, or production mutation.

## Source-audit findings to keep visible

Before Phase 2M, explicitly review the native-release disposition of currently pending native repository members: Brain memory, profile images, session warmup, usage quota, admin claims, account lifecycle and admin API. Admin/Wiki may remain web-focused where allowed, but do not assume release parity.

Also reconcile the stale `src/platform/consent/consentService.native.ts` pending status with the active native consent runtime, and remove migration/developer wording from any user-facing native public/utility surface before store release.

## Required response after validation/audit

Use the established four-section fitmacros handoff structure:

SECTION 1 — Current verified status  
SECTION 2 — Minimal safe implementation plan  
SECTION 3 — Delivery  
SECTION 4 — Change explanation

Report exactly what passed, failed, was blocked, was deployed or remains external. Do not automatically proceed to Phase 2L. After the validation campaign, determine from the original master plan and actual evidence whether the repository is ready to continue.
