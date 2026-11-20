## 2026-11-20 — SEC-03 removed per-message local observability throttle and hollow deploy gate

Removed the observability Function's process-local per-message/route throttle in favor of one durable Firestore ingestion policy shared across instances, retaining origin checks and sanitization. Replaced the nonempty-file `functions/.env` test in the two deploy scripts with a canonical semantic preflight. No client authentication methods or email sign-in pathways were removed.

## 2026-11-20 — SEC-02 retired race-prone scanner quota preflight

Deleted the server-private, read-only `checkScannerUsage()` helper after proving it had no remaining caller. Food-photo estimation now uses the existing atomic `reserveScannerUsage()` transaction as its sole quota admission gate, with a per-request receipt for failure recovery. Barcode's existing direct-reservation path and all other quota semantics remain intact.

## 2026-11-20 — SEC-01 replaced non-atomic billing entitlement write helper

Removed the now-unreferenced `writePremiumEntitlement()` helper that previously performed a separate unconditional entitlement merge with a partial cross-provider downgrade check. Webhook and Paddle provider-snapshot entitlement/subscription writes now use one ordered transactional persistence owner in `functions/index.js`, with pure ordering policy in `functions/billingEventGuards.js`. Other subscription metadata writes remain unchanged.

## 2026-11-20 — Current-tree environment file retirement

Deleted Git entries for .env, .env.development, and functions/.env. These local runtime settings are replaced with safe examples and deployment environment ownership; historical commits are intentionally preserved. No application features or privileged server implementations were removed.

## 2026-10-17 — Retired duplicate Preview presentation formatting (Phase 5)

Removed repeated numeric font-size/line-height styling from active shared Analytics/Auth/Onboarding/Profile/Simulator/chart/row/navigation/control components in favor of the single semantic `previewTextPresets` contract; existing purpose-specific layouts, metrics and content remain. Retired two independently implemented Food/History photo-edit badge visual structures and their repeated border/neutral-fill literals, and duplicate Food/History modal nutrition summary padding styles. The shared PhotoEditBadge and shared modal inset are now consumed directly. Replaced the fixed pale login icon background with theme-dependent semantic fill. Special capture viewfinder colors, provider-brand icon colors and Safari input auto-zoom protection are intentionally retained.

## 2026-10-17 — Retired fixed Food Details viewport and duplicate modal styles

Removed Food Details' unconditional 95px collapsed content reservation for short text, its vertically centered 32px heading row, its private neutral surface/radius, duplicate food-title/metadata/details font definitions, and identical modal-radius overrides in the shared details/confirmation shells. Existing behavior and accessible interactions remain through `InsetSurface`, shared modal text geometry, `PreviewText`, `ModalComposerShell` and `MeasuredReveal`. No Food data, scroll controls, navigation, provider, domain, production code or release functionality was removed.

## 2026-10-16 — Retired duplicate control styling and stronger Quick Log tile rest variant

Removed the obsolete `ActionTileButton.strongSurface` prop and its only Quick Log opt-in, which unnecessarily produced a darker resting fill than the canonical neutral tab/search surfaces. Removed independent label typography definitions for primary/compact/range tabs (`segmentLabel`, `segmentCompactLabel`, `rangeOptionLabel`), redundant calendar range-field font overrides, the identical-condition calendar neutral ternary and inconsistent native compact Search font override. All corresponding consumers now inherit the existing shared controls and semantic token contracts. No functional controls, calendar interactions, navigation, food logging, Preview Library disclosure, provider or production implementations were deleted.

## 2026-10-13 — Retired oversize Voice editor and raw corner literals

Removed the Voice-only 180–260px writing mode, text-content-driven field height changes, the separate expand-action row, the conditional footer action row and the separate recording Stop button. The inline 2/4-row control, mic-to-stop, and persistent canonical modal footer replace these. Replaced duplicated modal/input/popover radius literals with existing shared token ownership. No provider, data, domain, production, or real-time audio functionality was removed.

## 2026-10-12 — Replaced filled Voice mic accent and standalone Food controls layout

Removed the Voice mic's painted accent `MaterialFill` layers and mode-specific compact microphone sizing. A neutral face and decorative, transparent *external* radial edge halo provide the approved visual identity without replacing the real microphone meter. The FoodWorkspace tab/search/action controls no longer appear as independent sibling rows outside a section: those existing shared controls are composed once inside `PreviewSurface` with a borderless segmented track. No Quick Log action, filter, logging behavior or shared control was removed.

## 2026-10-12 — Retired Voice microphone wrappers and submit arrow

Removed the Voice-only tinted inset panel, concentric microphone halo, disappearing-mic busy-state branch, and input's circular send-arrow action. The same microphone remains in place with a subtle accent breathing material, while progress uses the reserved status/gauge slots. Typing and reviewed transcription continue through the shared `FormControl`, with Continue as the explicit submission action. No recorder, audio-level source, app lifecycle, Preview processing or production capability was removed.

## 2026-10-11 — Retired oversized Voice modal layout

Removed the Voice-only 440–560px minimum-height formula, `contentFill` stretch request, flex-filled microphone stage, and duplicated state-specific microphone presentation geometry. The single shared inset microphone panel now responds to ready, recording, and transcript-review states without large blank space. Recording functions, real microphone-level history, text composer, modal handle/close behavior, and shared keyboard/focus owner remain intact.

## 2026-10-11 — Retired decorative voice waveform and direct-send recording

Removed the sine-envelope animation posing as a multi-bar audio waveform, the in-recording Send-recording shortcut and obsolete icon-only recording/cancel controls. The real microphone's dBFS level feeds a rolling metering history instead; recording must complete into the existing editable composer before Continue. Recording, manual typing, optional expanded writing, preview-assisted processing, and shared modal handle dismissal remain available. No microphone, audio file, speech-to-text service, business rule or production feature was deleted.

## 2026-10-11 — Retired label padding and border-over-text presentation

Removed the shared floating label's unnecessary horizontal padding and the uninterrupted top-border stroke behind floated text. A measurement-based shared outlined gap replaces the line-through-label appearance, without restoring any solid label background. No form fields, functionality, modal, keyboard handling or production code was removed.

## 2026-10-11 — Retired duplicate Manual Food nutrition editor

Removed the Manual Entry-local `NutritionEditCell`, its four hardcoded editor-cell styles, and the surrounding bespoke nutrition panel. The existing canonical `FoodNutritionBoxes` / `MetricBox` presentation now owns both read-only display and its optional editable form slot. No nutrition data, serving values, photo capture routes, template controls, logging behavior, modal shell, production code or user-facing feature was removed.

## 2026-10-09 — Retired per-consumer carousel sizes and web scroll-without-capacity

Removed the public `size` override from `CarouselArrowControls` and the separate 44px Today / 36px Top Picks button declarations. Both consumers now use one 36px token and provide only their presentation center line. The existing half-overlap capability remains web-only.

Replaced the web focus provider's unconditional `owner.scrollBy` behavior with measured scroll-capacity negotiation through its shared `PreviewFocusScrollView`. No feature, camera path, audio processing, native focus owner, or production implementation was deleted.

## 2026-10-09 — Top Picks interior arrow inset retired on desktop web

The desktop-web Top Picks arrow placement no longer positions navigation directly over the last food card. Both arrows now reuse the shared edge-overlap presentation at the section boundary. The original inset behavior remains supported by the shared component and is unchanged in other contexts. No navigation capability or content was removed.

## 2026-10-09 — No removals for web hero edge-overlap adjustment

No components or capabilities were deleted. The existing shared `CarouselArrowControls` accepts a presentation-only, optional `edgeOverlap` prop consumed by `HeroCarousel` on desktop web. Top Picks and non-web/native presentation are unchanged.

## 2026-10-09 — Retired web full-window capture portal

The web capture branch no longer renders a React Native Web full-window `Modal` with conditional transparency/presentation style. The single `FullScreenCaptureModal` owner now mounts an inline overlay within `PreviewRoot` for web, while its native `Modal` branch remains unchanged. The earlier frame-only flex correction proved insufficient on desktop web and is superseded by root-relative overlay ownership.

No Camera/Barcode functionality was removed, and no duplicate capture feature was added.

## 2026-10-09 — Replaced duplicate carousel controllers

Retired Hero and Top Picks' separate scroll/page navigation state. Both now consume the measured shared carousel controller and arrow component, preserving each presentation and its interactions.

The camera's common frame no longer has an immersive-only flex basis. The immersive variant retains its original flex behavior; the contained desktop variant uses explicit dimensions and automatic flex basis. No camera, food or product capability was removed.

## 2026-10-09 — Capture modal sizing correction

Retired the desktop capture frame's `flex: 0` layout dependency. No capture functionality, food actions, carousel content, or production features were removed.

## 2026-10-09 — Retired failed Voice typing-only modal shrinking

The previous `typingComposerVisible` branch, `voiceCanvasCompact` styling, and conditional removal of `voiceModalMinHeight`/`contentFill` were retired after the user's actual iPhone screenshot showed a shortened blank modal with the input hidden behind the keyboard. The full shared modal height contract is restored for Voice typing and recording. No Voice capture, transcription, processing, or input capability was removed.

Desktop web Camera/Barcode no longer uses the browser-wide full-screen presentation; this change is limited to the shared `FullScreenCaptureModal` platform-responsive presentation. Mobile web/PWA/iOS/Android full-screen capture remains intact. No other components or product features were deleted.

## 2026-10-08 — Retired authenticated-child-only keyboard height override

Removed the `keyboardStableHeight` branch from `AuthenticatedScreenShell`. The previous override was applied below a shrinking, overflow-clipped `PreviewRoot` and did not resolve the observed iPhone navigation jump. Baseline-height ownership and mobile-web page-pan correction now live at the single shared Preview root/viewport layer.

No navigation, modal, Voice, Camera/Barcode, audio, or product capability was removed. Voice's former fixed recording-stage minimum height is no longer applied while typing, but is preserved for listening/recording.

## 2026-10-08 — No removals in keyboard-stable authenticated chrome correction

No components or capabilities were removed. The authenticated shell now holds its natural baseline height during keyboard visibility rather than allowing bottom navigation to re-anchor in a shrunken viewport.

## 2026-10-08 — Retired automatic native keyboard pan in Preview shared scroll owners

`PreviewFocusScrollView.native.tsx` no longer delegates automatic focus panning to `KeyboardAwareScrollView`, which could over-lift small floating dialogs without checking the shared focused-control geometry. Native scroll ownership now uses the same measured `safeVisibleRect` contract as web with a reusable non-scroll surface fallback. The installed dependency was not removed; other uses were not changed.

## 2026-10-08 — Retired Barcode-specific keyboard placement

Removed the Barcode manual-entry `keyboardBottomInset` positioning contract and its focused-footer `top` formula from `CameraCaptureShell`, together with the now-unused capture-specific `resolvePreviewKeyboardVisibleFrame` helper.

No Barcode capability or camera layout was deleted. Barcode now consumes the same focused-control geometry used elsewhere through the reusable `PreviewFocusRevealSurface`. The older `PreviewFocusVisibilityLift` remains deleted; the new owner is a generic non-scroll reveal strategy that measures the active input, applies only the minimum temporary correction, and leaves natural layout geometry intact.

## 2026-10-08 — Retired whole-modal keyboard framing

Removed the shared centered-modal policy that re-bounded the entire modal to the keyboard-visible frame (`keyboardTop`, `keyboardBottomInset`, keyboard-frame height, and modal-root height compensation). That policy competed with the canonical focused-control reveal contract and over-lifted small floating modals.

No modal, form, field, or product feature was deleted. Centered modals now preserve natural baseline geometry while the shared focus owner reveals the actual focused control. The specialized edge-to-edge Photo/Barcode capture geometry remains intentionally separate.

## 2026-10-08 — Retired Preview focus translation

- Deleted `src/modernization-preview/interaction/focus/PreviewFocusVisibilityLift.tsx` after migrating its only two active consumers (Barcode and Voice) to the shared keyboard-safe viewport / modal container ownership.
- Removed the unused `resolvePreviewFocusLift` function and its obsolete lift-presence tests.
- Preserved the scroll-owner focus-reveal model, `PreviewTextInput`, camera/voice providers and all production implementation. No functionality was intentionally deleted; keyboard visibility now belongs to container bounds rather than child transforms.

## 2026-10-07 — M5 retired local delivery helpers

Deleted after dependency/deadness review:

- `scripts/stackblitz-hard-sync.mjs` — destructive StackBlitz synchronization helper; incompatible with the current no-destructive-reset/no-discard workflow.
- `scripts/stackblitz-sync-status.mjs` — StackBlitz-specific status helper; superseded by the canonical Workflow B local/remote inspection process.
- `scripts/package-local-repo-zip.sh` — standing local repository ZIP helper; no active workflow or validator depended on it.
- package scripts `stackblitz:hard-sync`, `stackblitz:sync-status`, and `repo:zip-local`.

Deadness proof was based on the current M4 repository: the package entries were the executable exposure points, active governance/release/hygiene/Modernization validators did not invoke the helpers, and current engineering authority defines exactly two normal Git workflows. The exceptional repository-delivery skill remains for explicitly requested non-destructive packaging/recovery/handoff.

Not deleted: archived historical documentation, `docs/updates/firebase/fitmacros-app-domain-migration.md`, or `src/lib/runtime/*recovery*` modules. Those are historical/product-runtime responsibilities rather than obsolete development-workflow helpers.

## 2026-10-07 — M4 duplicate caller-structure cleanup

Removed the Search overlay's local navigation-result Pressable/icon/title/detail/forward-row implementation and its dedicated row styles after migrating Search to the canonical `NavigationRow`.

Removed Manual Food's local `Save as Template` switch-row wrapper/copy styles and direct `SwitchControl` composition after migrating that caller to `ToggleSettingRow`.

No navigation destination, keyboard-search behavior, Manual Food capability, setting value, product semantics, saved data, Brain/domain logic, Firebase, billing, auth or platform behavior was removed.

## 2026-10-06 — M3 screen-owned semantic logic relocation

Removed screen-local ownership of Insights/Simulator semantic fixture outputs, Quick Log Top Picks ranking/time-period logic, and History aggregation/fallback generation from the three Modernization renderer files.

The behavior was not deleted. Deterministic Preview-only replacements now live under `src/modernization-preview/view-models/**`, and screens consume those outputs through the existing shared presentation components. No production Brain/projection engine, Firebase, store, billing, auth, persistence or product capability was removed or replaced.

## 2026-10-06 — M2 Preview provider-leak cleanup

Removed the Preview-owned `src/modernization-preview/foundation/useVisualKeyboardViewport.ts` owner after migrating its web `visualViewport` behavior and native fallback into `src/platform/keyboard/**`.

Removed direct Camera/ImagePicker/Audio provider and browser camera mechanics from `Overlays.tsx` and `VoiceCaptureComposer.tsx`. Their user-facing behavior remains; ownership moved to platform capabilities rather than being deleted.

No product capability, assisted-entry flow, Preview route, Today behavior, Brain/domain logic, Firebase contract, billing/auth behavior, or saved data was removed.

## 2026-10-06 — M1 modal alias and overlay-host ownership cleanup

Removed the verified redundant `ComposerLayout` pass-through component/export after repository-wide Preview caller inspection found four remaining ownership points: the alias itself plus callers in `FoodWorkspace`, `Simulator`, and `PreviewOverlayHost`. All callers now consume `ModalComposerShell` directly.

Relocated, without removing behavior, the concrete Search, food/meal, history/weight and destructive-confirmation implementations that previously lived inside `PreviewOverlayHost.tsx` into focused overlay modules. `PreviewOverlayHost` remains as the single overlay router/state handoff.

No modal geometry, product capability, Preview state contract, Today UI, camera/voice behavior, Brain/domain logic, Firebase, billing, auth, or production persistence was removed.

# fitmacros deletion ledger

## 2026-10-05 — Modernization Preview stale-contract cleanup

Removed verified-dead compatibility/API surface after repository-wide consumer checks:

- dormant `RecordSection.viewControl` and its section-focus/ref plumbing;
- unused `SectionTextAction` shared component/export;
- ignored `FoodEntryRow.presentation` prop;
- pass-through `ModalWindowShell` alias/export after moving its remaining callers directly to `ModalComposerShell`.

These removals do not remove product capability or alter current rendering. The active Show More/Show Less RecordList behavior, canonical ModalComposerShell implementation, food row structure, Today composition and all Preview state semantics are preserved. The source validator now prevents these stale contracts from returning.


## 2026-10-03 — Modernization Preview duplicate locked-icon source retirement

Removed the 13 duplicate SVG files under `src/modernization-preview/assets/locked-icons/`.

The approved runtime glyph family remains fully owned by `src/modernization-preview/foundation/lockedIcons.tsx`, with `foundation/icons.tsx` as the semantic icon registry. Preview runtime/component/screen inspection found no consumer of the duplicate asset directory, the Modernization Preview validator did not depend on those files, and the assets were not public/runtime-addressable contracts.

The Preview validator now fails if the duplicate asset directory returns. No icon silhouette, runtime colorability, navigation behavior, Today visual, product logic, dependency, or public asset was removed.

## 2026-10-01 — Historical React Native migration-control retirement

Removed the retired historical migration authority after the product direction moved to Modernization Preview with the existing Expo / React Native implementation retained as a frozen code baseline:

- `docs/migration/react-native/**` phase, evidence, gate, checkpoint, and migration-control material;
- `.maestro/phase2m/**` migration-only flows;
- migration-specific agent skills and phase/native migration helper scripts;
- retired `migration:*`, native migration, and migration UI/UX package commands.

Current replacements are the generic engineering guidance in `AGENTS.md`, `docs/dev-rule/`, `docs/architecture/repository-structure.md`, and current repository/release validators. This removes process authority, not application capability: Brain/domain, Firebase, Functions, Firestore rules, billing, consent, ads, auth, PWA, routing, public flows, and the frozen Expo baseline remain in place. Validated with repository hygiene, forward ownership, release workflow, production readiness, and asset checks.

## 2026-09-14 — Local tracked artifact cleanup

Workflow 2 validation found a root `.DS_Store` still tracked by Git even though `.gitignore` already excludes `.DS_Store`. The clean handoff omits this generated macOS artifact. The GitHub-linked local repository must remove it once with `git rm -f .DS_Store` so `repo:hygiene:validate` can pass and future macOS metadata stays ignored. No product source or runtime behavior is removed.

## 2026-09-10 — Expo-only forward runtime retirement

By explicit corrective user instruction, the forward repository retired transitional React/Vite/Capacitor application ownership after a separate frozen legacy rollback repository had been created and successfully build-verified in StackBlitz.

Removed forward runtime/config owners include:

- `src/legacy-app/**`
- `src/main.jsx`
- root `index.html`
- `vite.config.js`
- `capacitor.config.json`
- `src/components/layout/AppShell.jsx` and its AppShell styling/tests where obsolete
- `src/features/protected/universal/AuthenticatedFeatureRuntime.web.tsx`
- `src/features/protected/universal/useLegacyProtectedRouteSync.web.ts`
- obsolete protected-route compatibility navigation modules replaced by Expo Router ownership
- obsolete Capacitor bridge/runtime helpers whose forward callers were removed or replaced
- `scripts/prerender-public-pages.mjs`
- `vercel.legacy.json` (rollback now lives in the frozen legacy repository artifact, not the forward tree)
- obsolete legacy-app onboarding integration coverage, replaced by Expo auth route-boundary integration coverage

Removed direct forward runtime dependencies include the Vite application plugin/runtime ownership and Capacitor/RevenueCat-Capacitor packages that no longer have forward callers. Vitest remains test tooling and is configured through `vitest.config.js`; its transitive toolchain must not be mistaken for Vite application ownership.

Replacement owners are Expo Router (`src/app/**`), `AuthenticatedSessionRuntime.web.tsx`, `AuthenticatedWebShell.web.tsx`, `ExpoProtectedNavigationProvider.web.tsx`, neutral web SEO contracts, Expo static build scripts, and platform-specific adapters.

This retirement does not delete the canonical Brain/domain/data/business implementation and does not declare Phase 1 complete. Protected RN/RNW presentation parity and native hard-exit evidence remain pending.


## 2026-09-07 — Phase 1B CNG native-root ownership transfer

Removed the legacy committed native project roots from the active migration repository after the user explicitly approved full legacy repository backups as sufficient recovery protection for Phase 1B item 4:

- `ios/` — legacy Capacitor iOS project tree
- `android/` — legacy Capacitor Android project tree

Recovery and ownership:

- the checksum-pinned full legacy baseline archive `fitmacros_react_native_migration_phase1_baseline_full_repo_2026-09-03(1).zip` remains identified by SHA-256 `7c306eacdeb923d36ec643c00a33af787fb7b052195c40912e72750b5f28958a`;
- the user confirmed additional full legacy backups are retained;
- the explicit exception is recorded at `docs/migration/react-native/evidence/phase1b/native-ownership-backup-exception.json`;
- generated Expo `ios/` and `android/` roots remain ignored/untracked under CNG and are recreated from `app.config.ts`/Expo configuration when genuinely needed.

This does not remove `src/main.jsx`, `src/legacy-app/**`, `capacitor.config.json`, Capacitor dependencies, legacy web/PWA production behavior, Firebase/backend contracts, billing, Brain/domain logic, or product features. It does not claim Xcode/Gradle/device/EAS validation or production native cutover.

Documentation-only archival in the same checkpoint:

- moved older July 10–13 changelog sections from active `CHANGELOG.md` to `docs/archive/2026-pre-release/CHANGELOG-2026-07-10-to-2026-07-13-additional.md` so the active changelog satisfies the existing repository hygiene limit; no historical record was deleted.

This is the single active deletion ledger. It records current intentional removals at a summary level so the repo does not carry duplicate cleanup logs.

## 2026-09-03 — Phase 1B.2 routing namespace cleanup

Removed migration-only files/config paths that are no longer valid after the standard Expo Router route root became authoritative:

- `src/expo-foundation/_layout.tsx` — Phase 1B.1 temporary router placeholder; replaced by the standard `src/app/_layout.tsx`.
- `src/expo-foundation/index.tsx` — Phase 1B.1 temporary placeholder route; replaced by the grouped `src/app/**` routing foundation.
- `metro.config.js` — ESM-form Metro config that Expo Doctor could not load correctly in this root `type: module` package; replaced by `metro.config.cjs`.

Relocation, not deletion of behavior:

- the former React/Vite orchestration directory `src/app/**` moved to `src/legacy-app/**` so Expo Router can own the standard `src/app/` namespace. `src/main.jsx`, imports, validators, and current docs were updated to preserve the same live/reference Vite behavior.

No product screen, route behavior, Firebase contract, Brain/domain logic, billing, ads, analytics, PWA implementation, Capacitor native project, or environment file was removed.


## 2026-08-30 — Verified unused source-boundary cleanup

Removed two source files only after repository-wide reference checks confirmed that current callers already use the authoritative modules directly:

- `src/core/engine/memory/memoryVersioning.js` — obsolete re-export-only memory versioning barrel; current Brain memory/reconciliation/public exports import the durable memory contract directly
- `src/lib/firebase/dailyLogs/index.js` — unused Firebase daily-log barrel; current repository ownership is `src/lib/firebase/dailyLogRepo.js` plus the active split daily-log modules where required

Guardrail update:

- `scripts/validate-baseline-cleanup.mjs` now fails if either stale path returns

No feature, Firebase endpoint, Firestore rule, data model, billing path, ad placement, or native platform source was removed.

## 2026-07-18 — Persisted-memory per-pattern rule removal

Removed the obsolete repeated nested validator from `firestore.rules`:

- `validBrainMemoryPattern`
- all fixed `values[0]` through `values[11]` pattern-validation calls

Why it was removed:

- the repeated validation caused a legitimate 12-pattern checkpoint to exceed Firestore Security Rules' fixed request-expression budget
- the checkpoint is a user-owned advisory cache, not an authorization or target-setting source
- nested pattern content is already normalized on write and again on read by `durableMemoryContract.js`; unsupported types are discarded, values are bounded, fingerprints are verified, and target-change authority is forced to `false`
- Firestore still enforces owner access, the fixed `current` document ID, the versioned top-level envelope, non-empty fingerprint, timestamp validity, and the 12-pattern maximum

## 2026-07-17 — Unused Firestore rule helper cleanup

Removed verified-unused Firestore helper functions that produced compiler warnings and had no match rule or validator caller:

- `validTemplateRecurringLog`
- `validRecurringTimingMode`
- `validScheduledMinuteOfDay`
- `validDailyContextSnapshot`
- `validTargetSnapshot`
- `validPhysiologySnapshot`
- `validRecurringLogSnapshot`
- `validAdjustmentTotals`

Validation note:

- repository search confirmed each helper was referenced only within the removed unused helper chain; no active allow rule, Function source, client write contract, or runtime behavior depended on them
- the removal is part of the Phase 6C Firestore deployment recovery and prevents the previous unused-function compiler warnings from returning

## 2026-07-05 — Rejected loading cleanup artifact removal

Removed the rejected app-wide loading-cleanup artifacts from the delivered source by reverting to the last stable stabilization-cleanup architecture and applying only the approved centered-loader indicator change.

Removed rejected files from the bad loading cleanup pass:

- `src/components/ui/SharedLoader.jsx`
- `src/components/ui/SharedLoader.module.css`
- `src/components/ui/ScreenLoadingFallback.jsx`
- `src/components/ui/ScreenLoadingFallback.module.css`

Restored file from the stable architecture:

- `src/components/ui/Spinner.module.css`

Validation note:

- this corrective deletion does not remove product functionality; it removes the over-scoped loading-system rewrite that replaced the intended branded initial loader and route skeleton/readiness behavior.


## 2026-06-30 — Local generated artifact cleanup

Removed verified local machine artifacts from the source-delivery repo after checking they are not runtime source, Firebase config, app assets, rules, indexes, or intended native configuration:

- `.DS_Store`
- `ios/App/.DS_Store`
- `android/local.properties`
- `android/.idea/workspace.xml`
- `ios/App/App.xcodeproj/xcuserdata/`
- `ios/App/App.xcodeproj/project.xcworkspace/xcuserdata/`
- `ios/App/CapApp-SPM/.swiftpm/xcode/xcuserdata/`

Guardrail updated:

- `.gitignore` now includes precise local-artifact entries for these file types/paths.
- `scripts/check-generated-artifacts.mjs` now fails if these artifacts return.

Validation notes:

- no Firebase Functions, Firestore rules, Storage rules, indexes, auth behavior, billing, ads, analytics, scanner/camera behavior, onboarding, simulator math, food logging, profile logic, route shell behavior, or UI screens were intentionally changed
- native source/config files were preserved; the removed native-folder files were only local IDE/SDK/user-state artifacts

## 2026-06-28 — Baseline stale-file cleanup

Removed verified stale source files after import/search validation confirmed they were not referenced by runtime source, tests, package scripts, Vite/Firebase/Vercel config, or validators. Current shared replacements remain in place.

Removed unused components/helpers:

- `src/components/layout/SectionHeaderBlock.jsx`
- `src/components/layout/SectionHeaderBlock.module.css`
- `src/components/ui/LogInfoPopup.jsx`
- `src/components/ui/LogInfoPopup.module.css`
- `src/features/public/components/PublicFormSubmitState.jsx`

Removed unused dashboard hero chart folder that had been replaced by the current Today hero/widget implementation:

- `src/features/dashboard/components/hero/CalorieHistoryHeroCard.jsx`
- `src/features/dashboard/components/hero/MacroTrendHeroCard.jsx`
- `src/features/dashboard/components/hero/heroCardPrimitives.js`
- `src/features/dashboard/components/hero/DashboardHeroCards.module.css`

Removed orphan CSS modules that were no longer imported by their paired components:

- `src/app/AuthenticatedShell.module.css`
- `src/components/ui/AnalyticsSectionFrame.module.css`
- `src/features/history/components/HistoryCustomRangeModal.module.css`
- `src/features/insights/components/InsightsHighlightsSection.module.css`
- `src/features/more/MoreScreen.module.css`

SEO/source cleanup:

- aligned `index.html` Open Graph/Twitter metadata with the committed `public/og-image.svg` asset
- updated `scripts/generate-og-image.mjs` so it regenerates the committed SVG instead of describing a missing PNG output

Guardrail added:

- `scripts/validate-baseline-cleanup.mjs`
- strengthened `scripts/validate-seo.mjs` to assert the configured social image asset exists
- `npm run baseline:validate`
- `docs/updates/repo-baseline-cleanup.md`

Validation notes:

- no Firebase rules, Functions, Storage rules, indexes, auth behavior, scanner/camera behavior, billing, ads, analytics, onboarding, simulator, food logging, profile, route shell, or app business logic was intentionally changed
- preserve Firebase compatibility and placeholder/deferred feature files unless an explicit product-removal decision is made

## 2026-06-28 — Documentation and log cleanup

Removed documentation-only files after repository search confirmed they were not imported by source code, tests, package scripts, Firebase config, Vite config, Vercel config, or runtime validators.

Removed root duplicate ledger:

- `DELETE_MANIFEST.md`

Removed historical product-intelligence phase notes and replaced them with `docs/updates/brain/status.md`:

- `docs/brain/product-intelligence-pi1a-status.md`
- `docs/brain/product-intelligence-pi2-status.md`
- `docs/brain/product-intelligence-pi3-status.md`
- `docs/brain/product-intelligence-pi4-status.md`
- `docs/brain/product-intelligence-pi5-status.md`
- `docs/brain/product-intelligence-pi6-status.md`
- `docs/brain/product-intelligence-pi7-projection-contract-status.md`
- `docs/brain/product-intelligence-post-pi6-audit.md`

Removed historical one-off dev-rule and hardening reports. Current active documentation remains in `docs/README.md`, `docs/dev-rule/development-session-rules.md`, `docs/updates/firebase/firebase-operation-inventory.md`, `docs/updates/mobile/pwa-installability-and-offline-shell.md`, `docs/updates/mobile/pwa-screen-finalization-and-native-mobile-plan.md`, and `docs/updates/mobile/auth-provider-foundation-hardening.md`.

- `docs/dev-rule/admin-console-noise-hardening.md`
- `docs/dev-rule/admin-screen-hardening.md`
- `docs/dev-rule/admin-server-jobs-shared-ui-implementation.md`
- `docs/dev-rule/firebase-arch06-10-combined-stabilization.md`
- `docs/dev-rule/firebase-operation-runner-foundation.md`
- `docs/dev-rule/firebase-profile-onboarding-baseline-migration.md`
- `docs/dev-rule/firebase-quick-log-manual-write-migration.md`
- `docs/dev-rule/firebase-session-controller-foundation.md`
- `docs/dev-rule/firebase-session-warmup.md`
- `docs/dev-rule/firestore-lite-emergency-stabilization.md`
- `docs/dev-rule/input-validation-hardening.md`
- `docs/dev-rule/meal-image-storage-template-log-hardening.md`
- `docs/dev-rule/meal-scanner-camera-flow-hardening.md`
- `docs/dev-rule/paddle-sandbox-billing.md`
- `docs/dev-rule/post-arch-01-toast-layering-error-surface-cleanup.md`
- `docs/dev-rule/post-arch-04-audit-remediation-safe-cleanup.md`
- `docs/dev-rule/post-arch-04b-notification-catalog-input-bounds.md`
- `docs/dev-rule/post-arch-04c-package-restore-notification-consolidation.md`
- `docs/dev-rule/premium-admin-job-hardening-implementation.md`
- `docs/dev-rule/premium-entitlement-authority-implementation.md`
- `docs/dev-rule/premium-gating-audit-status.md`
- `docs/dev-rule/public-landing-hero-asset-hardening.md`
- `docs/dev-rule/public-landing-signin-semantic-migration.md`
- `docs/dev-rule/repo-cleanup-prompt.md`
- `docs/dev-rule/scale-cost-profitability-model.md`
- `docs/dev-rule/surface-background-system.md`
- `docs/dev-rule/template-access-server-jobs-implementation.md`

Removed historical redesign planning/audit documents. Current redesign documentation remains in `docs/updates/redesign/status.md` and the former standalone redesign standards doc.

- `docs/redesign/completed-screens-shared-ui-audit.md`
- `docs/redesign/implementation-plan.md`

Validation notes:

- repository-wide markdown reference search was updated so active docs no longer point to removed docs
- runtime validators that depend on documentation were preserved by keeping the required PWA and Firebase inventory docs
- this cleanup changed documentation only; no production source code, tests, Firebase rules, Functions, Storage rules, indexes, package scripts, auth behavior, scanner/camera behavior, billing, ads, onboarding, simulator, food logging, or profile logic was changed


## 2026-06-28 — Documentation folder relocation

Removed the old documentation category folders after moving their active files into the approved layout:

- `docs/brain/` → `docs/updates/brain/`
- `docs/firebase/` → `docs/updates/firebase/`
- `docs/redesign/` → `docs/updates/redesign/` for status notes, with durable standards now merged into `docs/dev-rule/development-session-rules.md`

Current rule: `docs/dev-rule/` is reserved for evergreen rules and standards only; implementation/status notes live under `docs/updates/`.

Validation guardrail updated:

- `scripts/validate-baseline-cleanup.mjs` now fails if the old category folders return or if unexpected files are added under `docs/dev-rule/`.

## Previous code cleanup summary

Previous approved code cleanups removed unused CSS modules, stale UI primitives, old Stripe client hooks, dead assisted-camera shims, and split image optimizer files after import/search verification. Detailed historical prose was intentionally not carried forward into this lean ledger. If a removed code path is needed again, verify against the current source tree first instead of restoring from historical notes.

## 2026-07-02 — Development-rule doc consolidation

Removed the former standalone redesign standards doc after merging its durable shared UI/redesign standards into `docs/dev-rule/development-session-rules.md`. This keeps one authoritative development-rule document while preserving the standards content. References were updated in README/docs maps, redesign status notes, changelog, and baseline validation.



## Corrective chart suppression removal

- Deleted `src/lib/charts/chartAnimationRuntime.js` because the user explicitly rejected chart-animation suppression as a navigation responsiveness strategy. Recharts primitives are now exported directly through `src/lib/charts/rechartsAdapter.jsx`; chart animations remain enabled while navigation/taps stay free.

## 2026-07-06 — Motion rollback cleanup

- `src/components/ui/useMovingSelectionHighlight.js` — removed after rolling quick filters back to their direct accent selected-state behavior. The hook was only used by the rejected moving/glass quick-filter highlight implementation and had no remaining imports.

## 2026-07-13 — Phase 5 repository consolidation

No production source file or intended product feature was deleted in this pass.

Archived/moved for traceability:

- `docs/updates/phase-4-performance-ads-observability.md` → `docs/archive/2026-pre-release/phase-4-performance-ads-observability.md`
- Root `CHANGELOG.md` entries through 2026-07-08 → `docs/archive/2026-pre-release/CHANGELOG-through-2026-07-08.md`

Preserved after reference verification:

- `VoiceLogPlaceholderComposer` and other planned-feature placeholders with active inbound references.
- Native phase documents consumed by current validation scripts.
- Local native sync/restore helpers, now parameterized rather than removed because they remain part of the approved home workflow.
## 2026-09-10 — Protected route boundary filename cleanup

- Removed `src/features/protected/universal/AuthenticatedFeatureRouteScreen.native.tsx` as a platform-only filename and promoted the same React Native implementation to `src/features/protected/universal/AuthenticatedFeatureRouteScreen.tsx`. This is a move, not feature removal: native routes still use the same React Native compile surface, and Metro web can now resolve the base Expo route import while web-specific route files keep their direct feature owners.
- Removed `src/features/protected/universal/AuthenticatedFeatureRouteScreen.d.ts`; the universal `.tsx` runtime now supplies its own implementation and types, so the declaration-only shim is obsolete.
