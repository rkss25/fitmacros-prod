## 2026-03-25 — Centered modal + iOS input zoom correction
- Restored centered modal presentation as the default overlay layout.
- Updated shared modal viewport handling to follow the live visual viewport, preventing iOS dead-zone / blocked-tap behavior while the keyboard is open.
- Modal overlays now shift to keyboard-safe alignment only during active keyboard states instead of always pinning to the top.
- Strengthened iOS form-control font-size protection with a WebKit-specific 16px rule to stop Safari auto-zoom on focus.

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

## 2026-03-25 — Mobile scroll + date picker hardening
- Reworked the shared app/public/onboarding scroll shells so primary vertical scrolling now runs through absolute-positioned in-shell containers with explicit touch scrolling support instead of relying on viewport-fixed overflow panes.
- Restored `FormattedDateField` to a true native date-input tap target, which fixes mobile browsers that ignored the previous button-triggered hidden-input date picker pattern during onboarding, profile, simulator, and other shared date-field surfaces.
- Added shared focus-visible support for the formatted date field and relaxed the global body overscroll lock so mobile browsers can keep native scrolling and picker presentation stable across screens.


## 2026-03-25 — auth transition + modal feedback hardening

- Added redirect-aware auth transition handling so Google sign-in does not flash users back to the login surface while redirect restoration is still resolving.
- Standardized centered modal overlays into a shared component with safe-area padding, internal scroll support, and iOS-friendly touch behavior.
- Raised global loader overlay above composers and surfaced loader copy so Quick Add and template save flows show a clear in-progress state instead of appearing stuck.

## 2026-03-25 — iOS modal wall + auto-zoom hardening

- Reworked shared centered modal overlay to use a single outer scroll surface instead of nested scroll containers.
- Moved modal card alignment to top-safe positioning to avoid iOS Safari touch dead zones in Quick Add and template flows.
- Added coarse-pointer form-control hardening so native inputs, selects, and textareas render at 16px on touch devices and no longer trigger Safari focus zoom.

## 2026-03-25 — composer control regression rollback

- restored native checkbox/radio rendering by narrowing the global appearance reset to text-like controls only
- added explicit shared checkbox sizing/accent styling in `MealComposerForm` so Quick Add and Templates keep a visible toggle on mobile and desktop
- kept iOS input zoom prevention scoped to text-entry controls instead of every input type

