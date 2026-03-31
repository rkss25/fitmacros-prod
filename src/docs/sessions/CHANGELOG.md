# FitMacros — Session CHANGELOG

---

## Session: Hero nav button fix + cross-device widget sync
**Date:** 2026-03-31
**Phase:** Pre-Phase 1 fixes (out-of-band)
**Items completed:**
- Fix: Hero carousel nav button no longer moves on click
- Fix: Hero and highlight widget preferences now sync across devices via Firestore

### Files changed
- `src/features/dashboard/components/HeroSection.jsx`
- `src/lib/firebase/securityContract.js`
- `src/lib/firebase/schemaCompatibility.js`
- `src/lib/firebase/profileRepo.js`
- `src/stores/uiStore.js`
- `src/stores/uiStore.selectors.js`
- `src/lib/hooks/useAppBootstrap.js`

### Fix 1 — Button no longer moves on click

**Root cause:** `transform: translateY(-50%)` is a composited property. Some Chromium
builds reset it during `:active` state via the browser's native button UA stylesheet,
causing the button to snap upward on press.

**Fix:** Replaced `top: 50%; transform: translateY(-50%)` with `top: calc(50% - 16px)`
(half the 32px button height). This is a static pixel-resolved value — no transform
involved, nothing for any active state to override. Button stays locked in place.

### Fix 2 — Widget preferences sync across devices

**Root cause:** Hero widget selections were saved to `localStorage` only via
`safeWriteStoredValue(HERO_STORAGE_KEY, ...)`. The Firestore `preferences` field
in the user document only stored `unitSystem`. A second device always loaded defaults.

**Changes:**

`securityContract.js`
- Added `USER_PREFERENCES` to `CLIENT_MUTATION_SCOPES`
- Added `buildUserPreferencesPatch(preferences)` — builds a Firestore dot-notation
  merge patch for `preferences.unitSystem`, `preferences.heroWidgets`,
  `preferences.highlightWidgets`. Only whitelisted string-array fields accepted.
- Added `heroWidgets: []` and `highlightWidgets: []` to `buildUserBootstrapDocument`
  so new users get the fields created immediately.

`schemaCompatibility.js`
- Extended `normalizeUserPreferencesForRead` to return `heroWidgets` and
  `highlightWidgets` arrays. Returns `null` for each if not present or empty,
  so callers can distinguish "saved preference" from "no preference yet".

`profileRepo.js`
- Added `saveUserPreferences(uid, preferences)` — calls `runResilientWrite` with
  `setDoc(..., { merge: true })` using the dot-notation patch from
  `buildUserPreferencesPatch`. Fire-and-forget safe.

`uiStore.js`
- Added `import { useAuthStore } from './authStore'` to read uid without prop-threading
- Added `import { saveUserPreferences } from '../lib/firebase/profileRepo'`
- `toggleDashboardHeroWidget`: after updating localStorage, reads `uid` from
  `useAuthStore.getState().userId` and calls `saveUserPreferences` with the new
  hero + current highlight arrays. `.catch()` swallows failures — localStorage
  remains the on-device source of truth; Firestore is the cross-device sync layer.
- Added `hydrateFromPreferences(preferences)` action: called once at bootstrap.
  Only overwrites the store (and localStorage) if Firestore has non-empty arrays.
  If Firestore returns null (new user, never saved), localStorage values are kept.

`uiStore.selectors.js`
- Added `useHydrateFromPreferencesAction()` selector

`useAppBootstrap.js`
- Added `import { useUiStore }` 
- After `Promise.all` resolves and validation passes, calls
  `useUiStore.getState().hydrateFromPreferences(profileResult.preferences)`
  before `markRecoveryResolved`. Guard check already done above this point.

### Decisions made
- Widget sync is fire-and-forget (no loading state, no error toast). A failed
  Firestore write is non-fatal — the user's selection is already in localStorage
  and will appear on this device. The next successful toggle will re-sync.
- `hydrateFromPreferences` uses Firestore as the authoritative source only when it
  has data. localStorage wins on first load of a new device until the user makes
  their first toggle, which then writes to Firestore.
- `uid` is read internally from `useAuthStore.getState()` inside the toggle action —
  consistent with how other cross-store reads work in this codebase (e.g. profileStore
  reading from profileStore.getState() inside dailyLogStore).

### Next session
Continue with Phase 1, starting at item 1.1 (touch targets 44px).
Paste this entry at the start of the next session.
