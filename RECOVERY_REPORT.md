# fitmacros Forensic Recovery — Root Cause Report & Fix Package

## Verified Root Causes

### Regression 1: Onboarding save fails / form resets during onboarding

**Root cause: ownership inversion in the persistence path**

Three files were modified during the engine centralization to source form state from `useEngineTargetState(infoForm)` instead of the persisted `useActiveTarget()`:

| File | Baseline | Broken |
|------|----------|--------|
| `OnboardingFlowScreen.jsx` | `useActiveTarget()` | `useEngineTargetState(infoForm)` |
| `ProfileScreen.jsx` | `useActiveTarget()` | `useEngineTargetState(infoForm)` |
| `profileForm.js` | `buildMacroForm(activeTarget)`, `getProfileDerivedData(infoForm)` | `buildMacroForm(targetState)`, `getProfileDerivedData(infoForm, targetState)` |

**Why this breaks onboarding:**

1. During first-time onboarding, `activeTarget` is `null` in the store
2. `useEngineTargetState(infoForm)` passes `null` to `buildEngineTargetState`, which synthesizes a target from engine recommendations
3. Every time the user edits an `infoForm` field (height, weight, goal, etc.), `infoForm` changes → `useEngineTargetState` recomputes → creates a **new object reference** → the `useEffect` watching `targetState` fires → resets `macroForm` and `calorieTarget`
4. The user's macro inputs get overwritten by engine-derived values mid-onboarding

**Supporting domain change:** `calculateBmr`, `getActivityMultiplier`, and `calculateTdee` were deleted from `domain/profile.js`, forcing `profileForm.js` to import `computeEnginePhysiology` from the engine — pulling the engine into the persistence path.

### Regression 2: "Subscription status needs attention" banner

**Root cause: secondary symptom, not a direct code change**

The billing store (`billingStore.js`), billing repo (`billingRepo.js`), and banner component (`NetworkStatusBanner.jsx`) are **byte-identical** between baseline and broken repos. The banner appears when the Firestore billing listener fails to resolve a premium entitlement document and sets `billingConnectionState: 'degraded'`.

This is an existing behavior that fires in any environment where the Stripe/billing Firestore documents aren't accessible (dev, staging, or when Firestore permissions block the read). It was always there — the onboarding regression just keeps users on a screen where the banner is more visible.

**No code fix needed.** If the warning persists after the onboarding fix, it's an environment/permissions issue, not a code regression.

### Regression 3: Existing onboarded users asked to re-onboard

**Root cause: same ownership inversion as Regression 1**

Route gating (`useRouteResolution.js`, `AuthenticatedShell.jsx`, `App.jsx`) is unchanged. The gate checks `profile?.onboardingCompleted`, and the profile store + hydration are identical between repos.

The most likely trigger: on app load for an existing user, `useEngineTargetState(infoForm)` in ProfileScreen creates an unstable dependency chain that may cause render thrashing or error states before the persisted profile/target fully hydrate. Restoring `useActiveTarget()` removes this instability.

---

## Fix Package — 5 Files

### 1. `src/domain/profile.js`

**Change:** Restored `calculateBmr`, `getActivityMultiplier`, `calculateTdee` exports (appended to end of file).

**Why:** These were deleted during engine centralization. `profileForm.js` needs them for the domain-layer persistence path. The engine has its own copies internally — these domain versions serve the profile/onboarding form exclusively.

### 2. `src/stores/targetStore.selectors.js`

**Change:** Re-added `useActiveTarget()` hook alongside existing engine selectors.

**Why:** `OnboardingFlowScreen` and `ProfileScreen` need the raw persisted target for form initialization and save. `useEngineTargetState` is preserved for engine consumers (insights, dashboard, etc.).

### 3. `src/features/profile/lib/profileForm.js`

**Change:** Full restore to baseline contract.

Key reversions:
- `buildMacroForm(activeTarget)` — accepts flat persisted target, not engine state object
- `getProfileDerivedData(infoForm)` — uses domain `calculateBmr`/`calculateTdee`/`getRecommendedMacroTarget`, not engine
- `buildRecommendedMacroForm(derived, options)` — reads from `derived.recommendations`, not engine target state
- `hasMacroChanges(macroForm, infoForm, activeTarget)` — compares against flat persisted target
- Removed `getProfileTargetState` (was defined but never imported)
- Removed `resolveTargetSource` helper
- Removed engine imports (`buildEngineTargetState`, `computeEnginePhysiology`)

### 4. `src/features/profile/OnboardingFlowScreen.jsx`

**Change:** Switched from `useEngineTargetState(infoForm)` back to `useActiveTarget()`.

Key reversions:
- Form init: `buildMacroForm(activeTarget)` instead of `buildMacroForm(targetState)`
- Calorie init: `activeTarget?.kcal` instead of `targetState.active?.kcal`
- Sync effect: watches `activeTarget` instead of `targetState`
- Derived data: `getProfileDerivedData(infoForm)` (single arg)

**Preserved:** `useCoreEngineInsights` and `EngineGuidanceSection` remain as **read-only additive features**. They render guidance but never feed into form state or persistence. The insights hook resolves its own target state internally via `useCoreEngineOutput`.

### 5. `src/features/profile/ProfileScreen.jsx`

**Change:** Same pattern as OnboardingFlowScreen — all `targetState` references replaced with `activeTarget`.

Key reversions:
- `useActiveTarget()` instead of `useEngineTargetState(infoForm)`
- All `buildMacroForm(targetState)` → `buildMacroForm(activeTarget)`
- `getProfileDerivedData(infoForm)` single arg
- `hasMacroChanges(macroForm, infoForm, activeTarget)` flat target
- `buildRecommendedMacroForm(derived, ...)` reads from derived, not engine state

**Preserved:** `EngineGuidanceSection` and `useCoreEngineInsights` remain for read-only guidance display.

---

## Architecture Boundary Restored

```
PROFILE DOMAIN (persists)          ENGINE DOMAIN (computes)
─────────────────────────          ────────────────────────
profileStore                       core/engine/*
targetStore                        coreEngine.selectors
profileForm.js                     useEngineTargetState
  → buildMacroForm(activeTarget)   useCoreEngineInsights
  → getProfileDerivedData(info)    EngineGuidanceSection
  → buildTargetPayload(...)
  → hasMacroChanges(...)

         ┌──────────────┐
         │ Onboarding / │
         │  Profile UI  │
         └──────┬───────┘
                │
    ┌───────────┼───────────┐
    ▼                       ▼
useActiveTarget()    useCoreEngineInsights()
(form init/save)     (read-only guidance)
```

---

## Regression Validation Checklist

After applying fixes, verify:

- [ ] New user can complete full onboarding flow without form resets
- [ ] "Save profile" / "Enter fitmacros" button completes successfully
- [ ] After onboarding, user lands on dashboard (not re-onboarded)
- [ ] Existing onboarded user loads app directly to dashboard
- [ ] `onboardingCompleted` persists correctly through app reload
- [ ] ProfileScreen: edit profile info → save → persists correctly
- [ ] ProfileScreen: edit macros → save → persists correctly
- [ ] ProfileScreen: "Use Recommended" applies domain-derived recommendations
- [ ] EngineGuidanceSection renders in onboarding (read-only, no form interference)
- [ ] EngineGuidanceSection renders in ProfileScreen (read-only)
- [ ] Subscription banner: dismiss works; if it reappears after fix, it's an environment issue
- [ ] No console errors in onboarding or profile flows
- [ ] Engine insights/dashboard features remain functional (they use their own internal target resolution)
