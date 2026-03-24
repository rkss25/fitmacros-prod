## 2026-03-22 nav typography lock

- TopNav and BottomNav are explicitly frozen and excluded from typography remediation.
- These files must remain visually and structurally as-is until a later dedicated nav phase is approved.
- Typography guardrails now hard-exclude both navigation components so ongoing remediation work does not force changes in global navigation.
- Any future nav typography work must be treated as a separate, explicitly approved task with visual regression review.

# Typography hardening

## Scope delivered in this update

This update establishes the first production-safe typography hardening layer for FitMacros.

Implemented foundation:

- expanded canonical typography tokens in `src/styles/tokens.css`
- consolidated semantic roles in `src/styles/typography.js`
- added `Text` wrapper in `src/components/ui/Text.jsx`
- migrated shared navigation, form, and content-shell typography to semantic roles
- added guardrail script in `scripts/check-typography-guardrails.mjs`
- wired typography guardrails into CI via `npm run lint:typography`

## What the guardrail checks right now

The typography guardrail currently scans shared UI, layout, and system component folders for direct typography drift patterns:

- raw `fontSize` literals
- raw `letterSpacing` literals that do not use tracking tokens
- raw `lineHeight` literals that do not use line-height tokens

## Current enforcement boundary

This intentionally starts with shared surfaces first:

- `src/components/layout`
- `src/components/ui`
- `src/components/system`

Feature screens still contain legacy typography overrides and will be migrated in later phases. Enforcement can expand after those screens are cleaned up.

## Migration rule for contributors

When touching shared UI:

1. prefer `Text` with a semantic `variant`
2. if inline styles are required, compose from `typography` roles
3. do not introduce raw pixel font sizes, numeric line heights, or ad hoc letter spacing
4. add new semantic roles in `src/styles/typography.js` before introducing a one-off pattern

## Next implementation targets

- premium feature typography cleanup
- history screen micro-typography cleanup
- system banners and empty states
- screen-level audit pass for remaining direct font overrides


## Phase 2 — system messaging and premium/history cleanup

Completed in the latest implementation slice:
- migrated `AppCrashScreen`, `NetworkStatusBanner`, and `ToastNotice` to semantic typography roles
- normalized `PublicChrome` brand and footer copy to shared typography tokens
- removed raw premium screen typography values in `PremiumPlansScreen` and aligned plan pricing, badges, body copy, and billing note styles to semantic roles
- replaced dense 10px/11px history overlay and day-row typography overrides in `HistoryScreen` with shared caption/helper/control roles to improve readability and reduce token drift
- tightened guardrails by removing the compliant shared files above from the typography allowlist

Active freeze remains unchanged:
- `TopNav.jsx` and `BottomNav.jsx` stay excluded and must remain visually untouched until a dedicated nav phase is approved

## Phase 3 — premium shared components + information/legal + insights analytics

Completed in this implementation slice:
- normalized shared premium typography in `PremiumBadge`, `GoPremiumModal`, `UpgradeInlinePrompt`, and `PremiumPaywallPlaceholder` so upgrade surfaces now consume the semantic badge/title/body roles
- migrated `InfoPageScreen`, `PrivacyScreen`, and `TermsScreen` to the canonical eyebrow/section-title/body-longform contract for public information-heavy content
- aligned `MoreScreen` group headers and metadata to semantic eyebrow/body roles
- cleaned up insights premium overlays plus analytics carousel/chart card typography so dense labels, legends, and chart annotations now use shared helper/control/stat roles instead of ad hoc literals

Active freeze remains unchanged:
- `TopNav.jsx` and `BottomNav.jsx` stay excluded and untouched

## Contrast-governed semantic roles

Page label, page title, page description, card title, and card body now use dedicated semantic color tokens instead of inheriting the generic text stack. The light and dark themes both follow the same contrast ladder so hierarchy stays visually distinct across themes. Top nav and bottom nav remain excluded from this rollout.

## Bottom nav contrast exception

Approved exception to the nav freeze:
- `TopNav.jsx` remains fully frozen and untouched
- `BottomNav.jsx` remains layout-locked, but now has dedicated contrast tokens for icon/label parity across light and dark themes
- this is a contrast-only patch; no font-size, spacing, structure, or interaction refactor was introduced

## Screen-purpose typography system

A new screen-purpose typography registry now lives in `src/styles/screenTypography.js`.

This layer does not create a second token system. It defines **which semantic roles are allowed by screen purpose**, so screens can differ by composition without drifting into one-off typography.

Current screen-purpose categories:
- `data`
- `analytical`
- `input`
- `content`
- `hybrid`
- `system`

Current intent by category:
- `data` → dashboards, history, metric-first workflows
- `analytical` → insights, charts, explanation-rich analytics surfaces
- `input` → quick-log and form-heavy entry flows
- `content` → legal, help, static information, long-form reading surfaces
- `hybrid` → profile, meals, premium, mixed content/action surfaces
- `system` → crash, offline, and app-state messaging

Guardrail behavior in this phase:
- screen registry exists and is now part of typography governance
- guardrails validate that registry entries point to real files
- registered files can now be checked against the allowed typography role set for their declared screen purpose

## Bottom nav perceptual strength alignment

Bottom nav remains under the approved nav exception boundary, but the label now uses:
- `12px` size via the tab role instead of helper copy
- `600` weight to better match icon perceptual strength in light theme

This is intentionally limited to label legibility and balance. No layout, spacing, icon size, or interaction changes were introduced.


## 2026-03-23 shared layout refinement follow-up
- aligned main dropdown titles to the same uppercase eyebrow semantics used by Overview labels
- moved mini-card label/body to dedicated semantic roles instead of local font literals
- aligned History day rows to shared row title/meta semantics used by detailed food rows
- updated Today macro labels/values to semantic compact roles; removed the extra Adherence trailing label


## 2026-03-23 — shared input label unification
- Unified form labels, history custom range labels, history adjustment labels, and quick-add labels onto the shared `miniCardLabel` token.
- Restored quick-add input density to the standard shared field rhythm so it matches the history adjustment overlay.
- Kept previously approved product/list/card typography unchanged outside these input surfaces.


## 2026-03-23 — history adjustment + template option button refinement
- Adjustment entries in History now use the same `rowTitle` treatment as food names and rely on a subtle accent-tinted row highlight for distinction instead of heavier weight.
- The adjustment highlight intentionally reuses the same subtle active-surface pattern already used by bottom navigation rather than introducing a one-off emphasis treatment.
- Added a dedicated product-safe `optionButton` typography role for recurring template mode/day buttons so these interactive controls no longer rely on uppercase eyebrow/control styling.
- Recurring template option buttons now use the approved light-theme contract (`12px`, regular weight, `#37404A`, `#F7F7F9`) with dark-theme token counterparts defined centrally in `tokens.css`.


## 2026-03-23 — unified subtle highlight system cleanup

- Consolidated the app’s special/selected surface treatment into one shared subtle highlight system instead of letting tabs, segmented buttons, option chips, and highlighted rows drift independently.
- Added central light/dark tokens for the subtle highlight background, quieter border, and inset shadow in `src/styles/tokens.css`.
- Updated `src/components/ui/sharedButtonStyles.js` so shared active/selected button styles reuse the same subtle highlight contract.
- Aligned `Tabs` active states to the same subtle highlight system, which brings the History/Insights date-range controls into the same visual language as other selected controls.
- Updated the History adjustment row to use the same shared subtle highlight surface with a quieter border.
- Kept bottom navigation behavior visually stable while pointing its active background at the same shared highlight token, so one system now drives all approved subtle-highlight surfaces.
- Scope intentionally remains limited to selected/special surfaces. Primary CTA fills, premium buttons, and neutral secondary surfaces were not redesigned in this cleanup.


## 2026-03-23 — History adjustment action ownership cleanup

- Removed the row-level action menu from History adjustment entries to avoid split ownership between the row and the header action.
- Kept the `Adjustment` button as the single control point for the feature.
- Behavior is now context-driven:
  - no adjustment entry → button opens the adjustment editor
  - adjustment entry exists → button opens the action menu with Edit and Delete
- Preserved the subtle highlighted adjustment row treatment so the special-entry affordance remains visual rather than typographic.


## 2026-03-23 — Product info tooltip alignment cleanup

- Standardized the small inline information tooltip trigger across product surfaces that use it.
- Unified product-screen info tooltip usage on one shared inline config (`PRODUCT_INLINE_HELPER_TOOLTIP_PROPS`) instead of mixing ad-hoc size overrides.
- Tightened the shared `HelperTooltip` trigger alignment so info icons sit more consistently beside labels, section titles, and compact metric headers.
- Applied the shared product inline tooltip treatment to product surfaces currently using it:
  - Templates section title helper
  - Quick Log recent header helper
  - Meal composer inline helper
  - Dashboard adherence helper
  - Recurring template settings helper


## 2026-03-23 — Product inline helper tooltip coverage extension

- Extended the shared `PRODUCT_INLINE_HELPER_TOOLTIP_PROPS` alignment cleanup to Profile and Projection Simulator surfaces.
- Profile calculated-reference helpers and simulator input/inline-metric helper labels now use the same shared product inline info trigger sizing and alignment already applied in Today, Quick Log, Templates, and recurring settings.
- Kept the cleanup centralized in the shared helper-tooltip contract rather than adding local per-screen sizing overrides.
