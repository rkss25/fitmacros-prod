# Phase 1E — Universal design system and UI primitives

Last updated: 2026-09-07

> **Current checkpoint disposition — 2026-09-08:** Phase 1E–1J are accepted at the user-approved audited checkpoint. Any older text below describing recursive/chained validation, deferred acceptance, or a requirement to rerun already-proven prerequisite phases is retained only as historical evidence. Current validation is phase-local and proportional; `docs/migration/react-native/VALIDATION-MATRIX.md` and `PHASE-1E-J-CODE-AUDIT.md` record the controlling policy/evidence.

Controlling source: `fitmacros_react_native_universal_migration_master_plan_2026-09-03.pdf`, section 6.5.

Phase 1E creates the universal presentation foundation needed by later route/feature migration. It deliberately does **not** redesign fitmacros or switch production screens away from the existing React/Vite UI. On 2026-09-07 the user explicitly accepted the Phase 1E implementation for sequencing and authorized Phase 1F while deferring the formal Workflow 1 validation command; that deferred command must still be run and recorded.

## Entry condition

Phase 1D is accepted. The Workflow 1 StackBlitz formal gate `npm run migration:phase1d:validate` passed on 2026-09-07 with:

- Phase 1D data/Firebase/environment source validation — PASS;
- platform service adapter validation — PASS;
- focused tests — **8/8 files, 30/30 tests passed**;
- `tsc --noEmit` — PASS.

No Firebase deployment was required because Phase 1D did not change Firestore schema/rules/indexes or Functions behavior.

## Phase 1E requirement ledger

| # | Master-plan requirement | Current Phase 1E implementation | State |
| ---: | --- | --- | --- |
| 1 | Shared TypeScript tokens for color, typography, spacing, radius, elevation/shadow intent, motion and breakpoints; migrate approved tokens rather than redesign | `src/design/tokens.ts` mirrors approved legacy CSS values/roles for light/dark colors, accents, macro colors, typography, spacing, radii, control dimensions, motion, breakpoints and shadow intent. `themeModel.ts` and `ThemeProvider.tsx` expose the typed theme without changing the legacy CSS source of truth used by production. | **user-accepted for sequencing — formal gate deferred** |
| 2 | Universal Button/Pressable, Text, Card, Input, Select/picker, feedback/loading, icon, badge, row, section, toast and overlay interfaces | `src/components/primitives/**` provides a single public barrel with all required primitives. The primitives are intentionally not wired into production feature screens yet. | **user-accepted for sequencing — formal gate deferred** |
| 3 | Prefer React Native `StyleSheet` / universal styling; web-specific DOM/CSS only where browser semantics require it | Universal primitives use React Native primitives and `StyleSheet`. `Select.web.tsx` is the deliberate semantic browser specialization; no CSS module is introduced for universal primitives. | **user-accepted for sequencing — formal gate deferred** |
| 4 | Preserve macro colors and established light/dark contrast roles | Protein `#00a4ff`, carbs `#00f77f`, fat `#ffed00`, kcal `#ff8c00`, approved accent families and light/dark role values are carried from `src/styles/tokens.css`. The Phase 1E source validator cross-checks key values against the legacy token source. | **user-accepted for sequencing — formal gate deferred** |
| 5 | Keep input behavior platform-correct | `Input.tsx` uses React Native `TextInput` with `inputMode`, keyboard-related native props and accessibility semantics. `Select.web.tsx` uses a real browser `<select>` while the universal/native `Select.tsx` uses React Native modal/pressable controls. | **user-accepted for sequencing — formal gate deferred** |
| 6 | Do not port `BottomComposer` as a generic DOM sheet; define shared ComposerContent plus web/native shells | `ComposerContent.tsx` owns reusable scrollable content. `ComposerShell.web.tsx` and `ComposerShell.native.tsx` own presentation. The native shell uses safe-area/keyboard primitives but intentionally stops short of Phase 2 gesture/keyboard hardening. Legacy `src/components/ui/BottomComposer.jsx` remains untouched as the current production/reference behavior. | **user-accepted for sequencing — formal gate deferred** |
| 7 | Accessibility defaults belong in primitives | Shared pressables provide button role/state and minimum touch-target hit slop; Button/Input/Select/Toast/Overlay provide inherited labels/state/live-region/modal defaults. Platform-specific focus/semantic behavior remains with the appropriate web/native implementation. | **user-accepted for sequencing — formal gate deferred** |

## Architecture boundaries

Phase 1E owns presentation infrastructure only:

- `src/design/**` owns typed design tokens and the universal theme model;
- `src/components/primitives/**` owns universal presentation primitives;
- platform-specific picker/composer presentation stays in `.web.tsx` / `.native.tsx` files;
- business rules remain in Brain/domain/data/store owners;
- existing `src/components/ui/**` remains the production/reference web implementation until later feature migration;
- no feature route has been migrated to these primitives by Phase 1E.

The universal token layer intentionally coexists with legacy CSS tokens during the dual-runtime window. It is a typed migration representation of approved roles, not a competing visual redesign.

## Phase 1E validation contract

Source/static architecture gate:

```text
npm run migration:phase1e:source:validate
```

Focused pure contract tests:

```text
npm run migration:phase1e:test
```

Formal Phase 1E gate:

```text
npm run migration:phase1e:validate
```

The formal gate runs the Phase 1E source validator, focused token/accessibility/primitive-contract tests, TypeScript and the existing Expo web source-safety validator. It is intended to prove the touched universal boundary without pretending that unmigrated production screens have visual parity.

## Current validation evidence

AI environment evidence on 2026-09-07:

- `node scripts/validate-phase1e-design-system.mjs` — PASS;
- TypeScript syntax transpile of all 29 new Phase 1E `.ts`/`.tsx` files using the available global TypeScript compiler — PASS;
- clean dependency installation could not complete within the execution window, so local Vitest/`tsc --noEmit`/Expo dependency-backed validation was **not** claimed.

The user accepted Phase 1E for sequencing on 2026-09-07, but the dependency-backed formal validation remains pending and must not be described as a pass:

```text
npm run migration:phase1e:validate
```

## Stop boundary

Phase 1E owns only the universal design system/primitives. The user-authorized sequencing exception allowed Phase 1F to begin before the deferred formal gate was run; it does not expand Phase 1E scope. Phase 1E did not migrate production feature screens, retire legacy UI/CSS, rebuild native BottomComposer gestures, change Brain/data/backend behavior, or claim simulator/device validation.
