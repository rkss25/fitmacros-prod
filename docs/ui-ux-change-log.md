# UI / UX change log

## 2026-03-22

### Typography remediation foundation
- established canonical typography tokens and semantic roles
- added shared `Text` primitive for role-based text rendering
- migrated shared layout and form surfaces to semantic roles
- added typography guardrails to limit new drift in shared UI layers

### Nav typography freeze
- locked `TopNav` and `BottomNav` out of the typography rollout
- restored `TopNav` to the approved as-is implementation
- guardrails explicitly exclude both nav components

### Typography phase 2
- normalized system messaging surfaces, public chrome, premium screen, and history microcopy
- reduced raw dense typography usage in high-visibility user-facing surfaces

### Typography phase 3
- normalized shared premium upgrade surfaces
- aligned information/legal reading pages to the canonical content typography stack
- reduced insights analytics label/legend drift

### Contrast-governed text hierarchy
- introduced dedicated semantic text colors for page label, page title, page description, card title, and card body
- aligned light and dark themes to the same contrast-ladder logic for reading hierarchy

### Bottom nav contrast-only hotfix
- preserved nav layout lock while correcting icon/label contrast pairing in bottom nav
- kept top nav untouched

### Screen-purpose typography system
- introduced a first-class screen-purpose typography registry in `src/styles/screenTypography.js`
- established category-level role composition for data, analytical, input, content, hybrid, and system screens
- added guardrail awareness for screen-purpose typography governance

### Bottom nav perceptual label fix
- increased bottom nav label usage from helper text to the 12px tab role
- aligned bottom nav label weight to 600 for better icon/text balance in light theme
- kept bottom nav spacing, icon sizing, layout, and interaction model unchanged


## 2026-03-23 shared layout refinement follow-up
- aligned main dropdown titles to the same uppercase eyebrow semantics used by Overview labels
- moved mini-card label/body to dedicated semantic roles instead of local font literals
- aligned History day rows to shared row title/meta semantics used by detailed food rows
- updated Today macro labels/values to semantic compact roles; removed the extra Adherence trailing label


## 2026-03-23 — shared input label unification
- Unified form labels, history custom range labels, history adjustment labels, and quick-add labels onto the shared `miniCardLabel` token.
- Restored quick-add input density to the standard shared field rhythm so it matches the history adjustment overlay.
- Kept previously approved product/list/card typography unchanged outside these input surfaces.


## 2026-03-24

- Projection simulator now exposes a **Gender** field in the Body and goal section.
- The simulator field defaults from the saved profile sex value and remains reset-safe when using **Reset to profile**.
- BMR and TDEE readouts now stay visibly traceable to the same profile-driven gender input already used elsewhere in the product.

## 2026-03-25 — Mobile Google sign-in hardening
- Switched Google auth interaction selection to prefer Firebase redirect flow on deployed mobile browsers, including Chrome on Android.
- Kept popup-first behavior for desktop browsers and local preview hosts so local development stays fast and existing desktop sign-in remains unchanged.
- This fixes the staging mobile-web issue where the Google chooser opened and immediately closed on real mobile devices.

- Mobile web auth hardening: blocked Google sign-in inside detected in-app browsers and added device-browser guidance so iPhone/Android users are directed to Safari/Chrome instead of hitting Google's secure-browser policy block.
- Onboarding shell hardening: enabled native vertical scrolling on the onboarding container for touch devices so Android users can complete the full setup flow without getting trapped above the fold.

- Refactored shared text-entry control sizing for iOS Safari stability. Added shared text/select control classes, moved interactive field sizing onto `--type-size-control-input`, and migrated all live JSX input/select surfaces using shared control styles so text/search/number/date/select fields share one mobile-safe non-zoom path.

- Refined bottom composer behavior for mobile keyboard usage: stopped double keyboard offsetting, locked background scroll while open, and standardized circular async icon actions for composer footers and inline log/delete controls.
- Migrated Quick Log recent/templates inline logging, Today delete, and template menu log feedback to the shared icon-state pattern (idle, spinner, success) without changing backend logic.

- Fixed History regression after composer/action-state refinement by restoring the shared Button import in HistoryScreen.
- Extended template action-menu trigger transitions to cover template delete as well as template log.

## 2026-03-26 — shared composer and icon-action normalization
- Unified composer action controls onto one shared action bar so Quick Add, History Adjustment, and Template Auto-log now use the same close/cancel/confirm button treatment.
- Normalized shared icon buttons to one subtle circular border system with shared hover/press feedback, removing mixed plain/boxed/circular drift across composer and row action surfaces.
- Reworked History adjustment row to reuse the shared food-entry row layout, removed the highlighted special card styling, and moved edit/delete into the row menu trigger.
- Added shared deferred-removal behavior for Today, History, and Template delete flows so delete now shows spinner → check before removal.
- Replaced calendar-style sort affordances in Today/History/Templates with the simpler up-down sort icon.

- Quick Log section sort actions now use the same shared up/down sort icon treatment as Today, History, and Templates to avoid local icon drift.


## 2026-03-27 — onboarding flow restructuring
- Replaced the first-run single-card setup workspace with a dedicated step-based onboarding flow that stages profile, metabolism, target, calorie, and tab-orientation decisions across separate screens.
- Preserved the existing profile and macro calculation logic while moving the experience into a narrative flow with a stable action rail, progress indicator, and keyboard-safe mobile spacing.
- Added an immutable onboarding baseline record so the user's original starting profile remains visible later in Profile without being overwritten by normal profile edits.
- Added Firestore-backed onboarding record support and matching rules so the new starting-profile snapshot remains readable and create-only for the account owner.

- Onboarding validation now checks only the active step, fixing the regression where Continue on Gender incorrectly failed because later fields like date of birth were still empty.
- Replaced flat option buttons in onboarding with vertical wheel-style pickers for gender, activity level, and goal so the step flow feels more guided and premium.
- Replaced the native date picker with a custom day / month / year wheel layout inside onboarding to keep the interaction consistent across web and mobile browsers.
- Replaced current-weight and target-weight free-text entry in onboarding with controlled range sliders plus prominent live value readouts for a more tactile setup flow.
