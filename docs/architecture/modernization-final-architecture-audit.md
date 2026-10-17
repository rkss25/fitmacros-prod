# Modernization Preview — M7 final architecture audit

Updated: 2026-10-17

Audited source of truth: `5d90f4c2e72b48cfb39aa5d793f84a547b8b9186`

## Executive verdict

The Modernization Preview source architecture is ready to exit the M0-M7 remediation sequence.

**Source-architecture readiness: 9.2 / 10.**

The remaining risk is not duplicate ownership or layer confusion. The main open gate is real-environment evidence: desktop browser, mobile browser/installed PWA, iOS and Android runtime/device validation from M6 is still Pending.

This audit does **not** certify production migration, native release, Firebase deployment, store submission, provider-console readiness, or real-device runtime behavior.

## 2026-10-15 — UI consistency hardening increment B

The visual-hardening pass starts from live main `702845d2e3e6d05f524ba8a7b9b4d1c070e63ac5` and preserves the existing responsibility-based shared architecture.

- Removed the unused authenticated `surfaceSection` role and retired `surfaceSoft` after migrating its only authenticated consumers (shared selection pills, date-picker calendar cells and selected record rows) to the canonical `surfaceNeutral` role. The public-site palette's separate `surfaceSoft` token is unchanged.
- Kept `surfaceSecondary`, `surfaceNeutralStrong`, `surfaceEntry`, `surfaceRaised`, Hero surfaces, metric colors and accent families because they still have distinct active responsibilities.
- Corrected centered Food Details and confirmation modal variants to retain the canonical 24px modal radius instead of overriding the shared shell to the 22px section radius.
- Extended source/test guards so redundant authenticated neutral roles and modal-radius drift cannot return silently.
- No screen-specific wrapper, production UI migration, domain/Brain rule, Firebase behavior, auth, billing, persistence, package dependency or native infrastructure changed.

## 2026-10-15 — UI consistency hardening increment C

Focused visual correction now builds on the published shared-contract commit `4e4ed8c852c570ea335fc144f02d364b209fbcaa`.

- Voice keeps the same canonical handle-only ModalComposerShell, 96px neutral microphone, real audio-level history, reduced-motion glow, editable shared FormControl, permanent Cancel/Continue footer and Preview-only simulated transcription seam. Its stage is now content-driven: the obsolete 196px stage minimum and permanently reserved idle gauge region are removed, while recording/busy feedback appears only when active inside the same stable bounded modal.
- Food Details keeps the canonical FoodModalSummary/FoodNutritionBoxes/FoodDetailsPanel ownership. Long names now use the existing two-line vertical BillboardText behavior, the expanded Details viewport is bounded to eight text lines, the Details panel consumes the semantic 16px inset radius, and the existing internal scroll-jump control receives reserved content clearance so it does not cover Details copy.
- AuthenticatedScreenShell suppresses page-level floating overlays and scroll-jump chrome whenever a Preview modal overlay is active, without removing the underlying shared navigation feature.
- RecordList now owns configurable disclosure copy with Show More/Show Less as unchanged defaults. Quick Log Library uses the existing all-at-once reveal path with 10 initial rows and View All/View Less, so no Quick Log-specific list implementation was introduced.
- The deliberately long Cottage Cheese Preview fixture remains unchanged as overflow regression coverage. No food/domain semantics, Brain, Firebase, auth, billing, persistence, production UI, package dependency or native release infrastructure changed.

## 2026-10-15 — Authenticated Preview shell regression corrective

- Corrected the Increment C overlay-state hook placement: `AuthenticatedScreenShell` now owns `usePreviewState()` before reading `state.overlay`, while the accidental unused hook in `PublicSiteChrome` is removed.
- This restores authenticated Modernization Preview rendering while preserving the intended modal-aware suppression of page-level floating overlays and scroll-jump chrome.
- Added source/test guards that verify the hook is present in the authenticated shell and absent from unrelated public chrome.
- No visual design, Preview state semantics, production UI, Brain, Firebase, auth, billing, persistence, dependency, or native behavior changed.

## 2026-10-16 — Phase 2 shared visual foundations (Light and Dark)

Phase 1 approved a dual-theme semantic surface contract and typography hierarchy. Phase 2 is restricted to shared foundation and typography ownership; tab, search, action-tile and Food Details treatments remain scheduled for the separately approved subsequent phases.

- **Resting surfaces:** Light canvas `#F7F9F8`, primary `#FFFFFF`, inset `#F3F4F4`; Dark canvas `#101214`, primary `#151719`, inset `#1D2123`, raised `#191C1F`. The regular outlined field's `surface` aligns with the primary card fill in both themes. Existing raised/Hero/metric/status treatments remain intentionally separate. Secondary and strong control-state roles remain until consumer convergence in Phase 3.
- **Shared typography:** `foundation/tokens.ts` now defines line height for all seven PreviewText roles (caption 17, detail 19, body 22, label 19, section 23, title 28, hero 34). `PreviewText.tsx` consumes these roles. Shared section headings, subtitles, preference labels and both clickable and passive record rows stop overriding role font sizes, line heights, and weights. Existing system font families are preserved.
- **Semantic insets:** `AppPatterns.InsetSurface` now uses `theme.accent.surface` for `tone="accent"`; ordinary neutral and explicit metric/status tint roles remain distinct. Existing `PreviewSurface` stays the canonical section/floating surface wrapper; no duplicate skeleton was created.
- **Safety:** `PreviewTextInput` retains the existing 16px web focus floor for Safari zoom safety. No Library disclosure behavior, tab/filter behavior, domain/Brain logic, Firebase, billing, auth, persistence, package dependencies, native release or production UI changed.
- **Evidence:** focused architecture test and Modernization source validator guard the contract. Browser/PWA, iOS and Android visual acceptance is a separate evidence gate. Phase 3: migrate the equivalent resting tabs/filters/tiles/search clear treatments and typography. Phase 4: Food Details spacing and content geometry. Phase 5: remaining consumers and device/browser evidence.

## 2026-10-16 — Phase 3 canonical controls and tab consumer migration

**Starting source:** GitHub `main` `3eabb47b73c7cca841b9d5b949a8b1184190ba5a`. This phase implements the previously approved Light/Dark rest-fill and typography contract in its **actual consumers**; it is not another token-only pass.

### Ownership and migration

| Responsibility | Canonical owner | Equivalent consumers converged |
| --- | --- | --- |
| Neutral resting control / focused and selected states | `foundation/theme.ts` and `components/Controls.tsx` | Primary modes, date-range tracks, filter pills, Search clear action, date navigator and calendar launcher |
| Primary/secondary control typography and dimensions | `foundation/tokens.ts` with `Controls.SegmentedControl`, `SelectionTrack`, `SelectionPill`, `RangeSelector` | Food Quick Log/Auto-Log/Manage, History/Adjustment, Insights/Simulator, History/Insights ranges, Trend metrics, Total/Average, More Settings choice chips |
| Action-tile resting and pressed surfaces | `components/Button.ActionTileButton` | Photo, Barcode, Voice, Manual through `FoodWorkspace.QuickLogMethodGrid` |
| Calendar range selection and date-label typography | `components/DatePickerLauncher` | `RangeSelector`, `DateNavigator`, calendar modal |
| Neutral action chrome | `components/Button` | Neutral circular action and theme toggle thumbnail |

- Shared primary mode tracks now all use the 46px / 13px-semibold rule; Food no longer opts into a compact 38px primary track. Secondary selection/filter tracks remain 38px, pills 34px, and date-range tracks 44px with 12px-semibold labels, all through shared geometry/typography tokens. Compact paths are legitimate semantic density variants, not screen forks.
- Search's clear X now uses `surfaceEntry`, i.e. the primary card surface in each theme, instead of page `canvas`. All ordinary resting neutral tracks/tiles use `surfaceNeutral` (Light `#F3F4F4`, Dark `#1D2123`). `surfaceNeutralStrong` remains for **pressed feedback only** where applicable. Semantic accent-selected, raised, Hero, chart metric, disabled, status, public-site and camera fills remain intentionally distinct.
- Removed the obsolete `ActionTileButton.strongSurface` variant and its Quick Log opt-in, duplicated tab/compact/range label style definitions and independent calendar range/day font literals. Reused existing shared control skeletons and existing selection keyboard/tablist accessibility; no new parallel components.
- Migrated secondary date/selector paths and Search input compact typography onto the shared field/text owner, retaining platform-appropriate browser focus/zoom accommodations. Focused architecture tests and the existing Preview source validator enforce actual consumers and forbid the retired duplicates.

**Scope limits / remaining gates:** Phase 4 still owns Food Details content-height and top-padding geometry and broader modal details. Phase 5 audits remaining app-wide font/spacing/neutral exceptions, including chart micro-typography, after Phase 3 control convergence. `RecordList` disclosure behavior—including the existing Quick Log View All/View Less—has not been changed by this phase. No domain/Brain, billing, Firebase, auth, persistence, production UI, dependencies, or native release changes. Browser/PWA/iOS/Android visual parity is **pending device/browser evidence**; passing source guards alone is not proof of visual acceptance.

## 2026-10-17 — Phase 4 Food Details and canonical modal presentation

**Starting verified GitHub `main`:** `792f06b61f999de089bd6ce044aafda501737fea`.

- **Root cause:** `FoodDetailsPanel` forced a 5 × 19px text viewport for even a single line and vertically centered its heading in a 32px header. It also painted its own neutral fill and inset radius rather than consuming the existing `InsetSurface`. `ModalComposerShell` redundantly re-applied the same 24px radius for details and confirmation, and modal headings used local 20/22px font overrides.
- **Canonical ownership:** `AppPatterns.InsetSurface` owns the neutral inset and 16px radius; `foundation/modalGeometry.resolvePreviewModalTextViewportHeights` owns measured-content min/max sizing; `PreviewText` and `previewTypography` own semantic item/modal/dialog title text; `Overlays.ModalComposerShell` owns the floating 24px modal frame, handle, focus, dismissal, and footer variants. No parallel modal or Food Details component was created.
- **Consumer migration:** The existing `FoodDetailsPanel`, used through `PreviewFoodOverlays.PreviewFoodDetailsOverlay`, now uses `InsetSurface` and measured text size. Short descriptions use their actual text height, and overflow still keeps the approved 5-line collapsed / 8-line expanded ceilings, internal scroll-to-top/bottom jump action, and existing reduced-motion reveal behavior. The heading is top aligned and the optional maximize control is independently positioned so the label does not shift vertically when overflow appears.
- **Shared modal cleanup:** Details and confirmation modal variants inherit the one radius from `composerPanel`; their specialized headers, content padding, scroll, focus, keyboard, and drag handle behavior remain. Existing compact and confirmation modal title sizes stay visually the same but now resolve through shared `PreviewText` semantic roles. Food name and metadata use shared item-title/caption typography instead of local size/line-height copies.
- **Themes/platforms:** Light and Dark inherit the current `surfaceNeutral` through `InsetSurface`; semantic macro/metric pastel tiles remain intentionally distinct from neutral insets. No new theme-specific component fork, dependency, Firebase/Brain/domain change, auth/billing/persistence change, library behavior change, or production migration.
- **Validation:** Added deterministic viewport tests and source ownership regression guards; source/static checks alone do **not** establish browser, installed PWA, iOS, Android, accessible zoom or device acceptance. Those gates remain open, and Phase 5 will audit remaining screen-specific presentation overrides separately.

## 2026-10-17 — Phase 5 final shared-presentation consumer convergence

**Verified implementation base:** `main` `942173f8743fe1ef7875a39bacd1a3cd5db974d5`. Source-authority decisions follow the real repository, not older handoff notes or a theoretical visual redesign.

### Verified screen and shared ownership

- Audited all eight Preview screen source files: Today, Food/Plus, History, Insights, More, Deep Pages, Login and Onboarding already render via shared components with **no screen-local `StyleSheet.create()`**. Their feature logic, navigation and content composition are retained. No screen component was rewritten or duplicated.
- Audited the remaining shared consumers. Repeated ad hoc text dimensions were concentrated in `Analytics`, `Auth`, `Onboarding`, `ProfileMorePremium`, `Simulator`, `AppPatterns`, `DomainRows`, `Expandable`, `Records`, `Shells`, `Controls`, `VoiceCaptureComposer`, the camera presentation and `TrendChartShell`. They now consume the single `foundation/tokens.previewTextPresets` owner for dense captions, compact data, metric values, prominent scores and display headings; ordinary `PreviewText` semantic variants remain the default. Presets intentionally keep multiple **semantic density** roles instead of forcing a chart axis into a 14px body label. No text-role styling is redefined per screen or theme.
- Migrated the login email icon's hard-coded pale green background to `theme.accent.surface` so Dark mode and custom accents inherit the approved theme. Google/Facebook brand artwork remains fixed provider identity artwork, and immersive camera black/white chrome remains a deliberately separate capture semantic contract.
- Retired the two independently built food/weight photo-edit badge wrappers and their duplicated 28px shape/neutral fill/border rules; `AppPatterns.PhotoEditBadge` is now the actual owner consumed by Food and History overlays. Their identical nutrition-summary spacing is now shared through `foundation/tokens.previewModalPresentation`. No overlays or flows were recreated.
- Kept all shared UI motion, accessible labels, keyboard/focus and provider/platform seams intact. The explicit 16px web TextInput zoom floor and active capture-viewfinder styles are genuine platform/immersive exceptions, **not** an excuse for screen-local forks.

### Validation classification and remaining acceptance

Added architecture guards verifying all eight screens remain presentation-owner-free; all migrated component consumers use the shared text contract; Food/History use one badge and modal nutrition inset; and login decoration is Light/Dark-semantic. These source checks do not establish device results. Source validators and Vercel build must be executed/reviewed separately. Desktop web, mobile web/installed PWA, iOS and Android screenshot/accessibility parity remains **pending runtime/device validation**, not passed or failed without evidence. The original audit's audit-report-only historical SHA does not supersede the actual current `main`.

**Protected areas unchanged:** production UI and routing, `src/core/**`, `src/domain/**`, `src/data/**`, Firebase, billing, consent/privacy, real authentication, persistence, native output, dependency manifests and locks. No `RecordList` disclosure semantics (including View All/View Less) or Food/Brain behavior changed.

## M0-M6 remediation status

| Phase | Verified result |
| --- | --- |
| M0 — Engineering constitution | Complete. Current source-of-truth, shared-owner-first, React Native-first, Preview isolation and two-workflow rules are established and guarded. |
| M1 — Shared foundation ownership | Complete. `ModalComposerShell` is the centered modal owner; `PreviewOverlayHost` is routing-only; focused overlay modules consume shared foundations. |
| M2 — Cross-platform capability boundaries | Complete at source level. Camera/media/audio/keyboard provider mechanics live behind `src/platform/**` capability owners. |
| M3 — Semantic / view-model boundaries | Complete. Insights/Simulator semantics, Food Top Picks ranking and History aggregation/fallback semantics are outside renderers in deterministic Preview view models. |
| M4 — Caller consolidation | Complete for verified duplicates. Search consumes `NavigationRow`; Manual Food consumes `ToggleSettingRow`; generic detail/status rows legitimately continue to consume `RecordRowShell`. |
| M5 — Dead code / legacy workflow cleanup | Complete. Repository-local StackBlitz sync and ZIP helper scripts are gone; exceptional delivery guidance remains non-destructive. |
| M6 — Cross-platform hardening matrix | Source hardening complete. Shared modal geometry and Bottom Nav safe-area ownership are guarded; runtime/device evidence remains Pending. |

## Verified source findings

### 1. Screen ownership is clean

All eight Preview screen files are currently free of local `StyleSheet.create()` ownership.

They also do not directly import Camera, Audio, Image Picker, Firebase, billing, production Brain/runtime owners or browser provider mechanics.

The screen layer is therefore primarily route/page composition, local display state, interaction dispatch and binding to shared components/view models.

`PreviewDeepPageScreen.tsx` still imports `RecordRowShell` directly. This is intentional and valid: its remaining direct uses are generic detail/status/fixture rows where `RecordRowShell` itself is the canonical semantic skeleton. M4 correctly avoided creating artificial wrapper components solely to hide that import.

### 2. Today remains the calibration baseline

`src/modernization-preview/screens/PreviewHomeScreen.tsx` has the same Git blob SHA at M7 as it had at the published M1 checkpoint:

`2d0474c9d5cb2ac9014378e3edd4aae608ee702f`

The architecture remediation therefore did not silently rewrite the approved Today baseline while consolidating other screens.

### 3. Shared UI ownership is substantially converged

Current Preview source contains:

- 8 screen files
- 37 shared component files
- 11 foundation files
- 6 Preview view-model/test files

Key semantic owners remain singular:

- `SelectionTrack` / `SelectionPill` for selection movement/pills
- `PreviewSurface` for reusable surfaces
- `RecordSection -> RecordList -> RecordRowShell` for record/list structure
- `FoodEntryRow`, `WeightEntryRow`, `DailyBreakdownRow` for domain-aware row presentation
- `NavigationRow` for destination rows
- `ToggleSettingRow` for label/detail/switch settings
- `ModalComposerShell` for centered modal geometry
- `ConfirmationDialogShell` for confirmation specialization
- `AnchoredPopover` for lightweight anchored menus
- `FormControl` for form-control geometry
- `AuthenticatedScreenShell` for authenticated page chrome/scroll/floating-nav clearance

No retired `ComposerLayout`, `BottomSheetShell`, `NativeDatePickerLauncher` or Preview-owned `useVisualKeyboardViewport` implementation is present.

### 4. Overlay ownership is correctly split

`PreviewOverlayHost` contains routing/state handoff rather than concrete Search/Food/History/confirmation UI.

Focused modules own their feature presentation while consuming shared modal/record/form primitives.

The canonical raw React Native `Modal` lives in the shared overlay foundation. Feature overlays do not create independent modal geometry systems.

### 5. Semantic/view-model boundaries are clean

The Preview view-model layer contains:

- `semanticFixtures.ts`
- `insightsViewModel.ts`
- `projectionViewModel.ts`
- `foodViewModel.ts`
- `historyViewModel.ts`
- focused regression tests

None of these files import production Brain engine, production Insights/Projection feature runtime, authenticated stores, Firebase, billing or entitlement ownership.

The renderers no longer contain the audited pre-M3 semantic owners such as:

- hard-coded Overall Progress score/status construction
- trend dataset/KPI derivation
- Simulator reachability/projection-path semantics
- Top Picks ranking/time-of-day scoring
- History daily aggregation/synthetic fallback generation

This is the correct Preview boundary: deterministic mock semantic output shaped for presentation, without pretending to be production Brain authority.

### 6. Platform capability boundaries are clean

Provider/platform mechanics verified under `src/platform/**` include:

- Camera web/native implementations
- media-picker web/native implementations
- Audio/Voice provider lifecycle
- keyboard viewport web/native implementations

Preview Camera and Voice presentation consume those boundaries and do not import `expo-camera`, `expo-audio` or `expo-image-picker` directly.

Browser visual-viewport mechanics remain in the web keyboard capability. Native keyboard/camera implementations remain browser-free.

The small browser API usage that remains inside shared overlay/shell presentation is presentation-specific behavior such as Escape-key modal dismissal or installed-PWA display-mode detection, not provider/device ownership leakage.

### 7. Repository hygiene from M5 remains intact

The following retired local-delivery helpers are absent:

- `scripts/package-local-repo-zip.sh`
- `scripts/stackblitz-hard-sync.mjs`
- `scripts/stackblitz-sync-status.mjs`

Generated `ios/` and `android/` roots are not tracked.

No retired modal/keyboard/date-picker compatibility owners were found in the current tree.

### 8. Cross-platform source hardening is explicit

M6 added dedicated source/test ownership for:

- shared modal viewport clamping
- short/landscape Voice geometry
- Bottom Nav safe-area offset
- desktop/mobile/PWA/native platform matrix rules

The normal Preview validation path now includes the dedicated cross-platform source validator and foundation regression tests.

This is strong source evidence, but it must remain distinct from actual environment evidence.

## Open items and residual risk

### A. Real cross-platform runtime evidence — HIGH priority, not a source-architecture defect

The M6 matrix still requires real execution on:

- Desktop web
- Mobile web / installed PWA
- iOS
- Android

Important flows include Camera Photo, Barcode, image library, Voice permission/record/transcribe lifecycle, keyboard opening/closing, orientation/landscape behavior, modal dismissal, safe-area clearance, native Back behavior and touched-scope accessibility/console noise.

Until this is run, the Preview should be described as **source-hardened**, not cross-platform runtime-certified.

### B. Preview mock-to-production contract migration — MEDIUM future migration risk

Preview view models intentionally remain isolated deterministic mocks. When production migration begins, they must be replaced or adapted to canonical production view-model/domain outputs.

Do not promote Preview fixture values, mock scores, mock guidance or mock projection outcomes into production authority.

### C. Large shared modules — LOW maintainability risk

`Overlays.tsx` remains a broad shared module containing centered modal/popover foundations plus Camera presentation. Its responsibilities are not currently duplicated, so this is not a correctness blocker.

If future churn makes the file difficult to review, it may be reorganized into smaller shared-owner files without creating new semantic owners. No split is required solely for file-size aesthetics.

### D. Historical documentation — LOW governance risk

Historical/archive documentation remains intentionally preserved. Active engineering constitution/current architecture docs must continue to be treated as authoritative over old phase narratives.

### E. Separate UI parity backlog — non-blocking for architecture

Current Quick Log Library paging still uses the shared `Show More / Show Less` RecordList contract.

The previously approved product/UI direction calls for `View All / View Less` in the Quick Log Library with all rows shown by View All. That remains a separate presentation/interaction follow-up and is not evidence of duplicate ownership.

## Architecture invariants to preserve after M7

1. Search before creating a component/owner.
2. One semantic owner per reusable responsibility.
3. Screens compose; shared components own reusable structure/geometry.
4. UI consumes semantic outputs; it does not invent Brain/domain rules.
5. Platform/provider mechanics stay behind capability boundaries.
6. Preview remains isolated from production writes/auth/billing/Firebase/Brain runtime.
7. Today stays the calibration baseline unless explicitly redesigned.
8. Runtime evidence is never inferred from source validation.
9. Production migration should reuse the approved shared skeletons rather than fork new screen-specific equivalents.
10. GitHub `main` remains source of truth under the two approved development workflows.

## M7 conclusion

No new application-code corrective is required to close the architecture remediation sequence.

The M0-M7 work has changed the primary architectural risk from **duplicate/ambiguous ownership** to the much healthier next-stage risk of **runtime validation and controlled production integration**.

The recommended next step is therefore **not another broad refactor**.

Proceed with:

1. the outstanding M6 real-environment validation campaign;
2. review/fix only failures demonstrated by that evidence;
3. then plan the production modernization migration screen-by-screen and shared-owner-first, preserving the architecture established here.

M7 is complete when this audit is published without relabeling the still-pending runtime/device gates as passed.
