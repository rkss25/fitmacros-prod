# Changelog

This changelog records current meaningful product/repository changes. Historical React Native migration phase diaries were intentionally removed on 2026-09-30; the current codebase is the only native implementation baseline.

## 2026-09-30 — Repository reset and native-history retirement

- Preserved the current Expo/React Native/React Native Web implementation as the frozen native baseline.
- Removed historical React Native Phase 1/Phase 2 documentation, evidence, Maestro phase flows, phase validators, native compile/smoke helpers, and native-specific tests that are no longer part of the active development program.
- Reduced root npm scripts from 199 to 68 current-state web/Preview/backend development and validation commands.
- Removed tracked local/generated artifacts from Git ownership and added generated CanvasKit WASM to `.gitignore`.
- Restored executable Git modes for Firebase/deployment shell scripts.
- Re-centered active UI development on the isolated Modernization Preview and retired the pre-Preview redesign status diary plus obsolete historical execution logs.
- Retained meaningful shared/web/backend/domain tests while removing 18 native-only tests tied to deferred native work.
- Future native development will begin with a fresh audit of the then-current code rather than retired migration records.

## 2026-09-30 — Static asset recovery

- Restored 120 legitimate missing media assets from the September 23 recovery repository without overwriting current files.
- Restored the canonical food-icon library to 110 icons.
- Restored missing public/brand/responsive/PWA assets.
- Asset recovery changed no product/business/domain implementation.

## 2026-09-27 — Modernization Preview visual-conformance corrective

- Preserved the isolated Preview architecture and deterministic local-only state.
- Continued convergence on the approved authenticated visual system through shared Preview foundations rather than production-screen edits.
- Production authenticated migration remains deferred until Preview approval.

## 2026-09-27 — Modernization Preview auth-boundary corrective

- Browser entry/exit for `/modernization` uses a clean production/Preview runtime boundary so production auth providers do not remain mounted during Preview transitions.
- Preview remains isolated from production authentication and user data.

## 2026-09-23 — Public design integration baseline

- Public website design work was integrated into the current Expo web codebase and retained as part of the forward repository baseline.

## 2026-09-30 — Active test-suite reset

- Retired 73 additional fragile visual/source-shape/motion/screen tests from the outgoing authenticated UI implementation.
- Preserved durable Brain/domain/Firebase/security/backend/PWA/public behavior tests and critical persistence/gating coverage.
- Vitest now discovers both `*.test.*` and `*.spec.*` and uses the automatic JSX runtime.
- Added a focused Modernization Preview critical-journey test for login → onboarding → authenticated navigation, local reset, route inventory, and Preview sign-out.
- The active commands are `npm test`, `npm run test:preview`, `npm run test:functions`, `npm run test:rules`, and `npm run test:all`.
