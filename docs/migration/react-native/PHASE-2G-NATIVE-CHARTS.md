# Phase 2G — native charts

Status: `source_implementation_complete_runtime_validation_deferred`

Checkpoint: `native_chart_renderer_source_complete`

Date: 2026-09-13

## Sequencing authority

The original migration master plan places Phase 2G before Phase 2H and Phase 2I. The user intentionally implemented Phase 2H and Phase 2I first, then explicitly returned to the skipped Phase 2G and authorized its implementation. This checkpoint completes the Phase 2G **source implementation** without rolling back or changing the already accepted Phase 2H/2I work. Phase 2J remains not started.

## Accepted input source

- repository: `fitmacros-phase2i-native-revenuecat-billing-source-2026-09-13.zip`
- SHA-256: `d46392a16b0031b34e38cf00dc6a0cf04bc0271713f00e1d01f83406d5101d51`
- archive size: `6,412,698 bytes`
- forward runtime: Expo / Universal React Native / React Native Web
- generated CNG `ios/` / `android/`: not repository source

## Renderer decision

Phase 2G selects **`react-native-svg`** for the native chart renderer. The fitmacros native chart workloads are bounded line/stacked-area/progress visualizations whose numerical meaning already comes from the shared Brain/view-model layer. SVG provides native iOS/Android drawing, works with Gesture Handler/Reanimated, keeps the implementation maintainable, and does not require a WebView.

The accepted Expo SDK 57-compatible source dependency is `react-native-svg` `15.15.4`.

This source selection does **not** convert deferred runtime performance evidence into a pass. Real-device frame consistency, large-range interaction, memory and accessibility profiling remain open. If those measurements later prove SVG unsuitable for a specific high-frequency chart, the renderer can be revisited behind the shared presentation contract without changing Brain/domain calculations.

## Shared numerical/presentation contract

`src/lib/charts/chartPresentationModel.ts` is the platform-neutral chart presentation boundary. It converts existing canonical fitmacros chart/view-model payloads into semantic series, domains, ticks, reference lines, interaction intent and accessibility summaries.

`src/lib/charts/chartScale.js` centralizes chart tick/scale helpers so web Recharts and native SVG do not independently re-invent numerical domains.

Web continues to use Recharts. Native uses React Native SVG. Both consume the same shared chart presentation metadata, while all Brain/domain calculations remain in their existing owners.

## Native chart implementation

### Today

`NativeDailyProgressChart.tsx` replaces the former static native macro grid with four real SVG progress rings driven by the existing Dashboard `macroCards` model. Rings use semantic fitmacros calorie/macro colors, Reanimated progress animation, system reduced-motion semantics and progressbar accessibility values. Over-target percentages remain truthful while the visual ring is capped at one revolution.

### Insights

`NativeInsightsTrendChart.tsx` renders all six current fitmacros trend meanings produced by `buildInsightsTrendCards`:

- calorie trend with target line;
- protein/carbs/fat intake plus target lines;
- stacked macro calorie split;
- macro adherence;
- consistency/adherence;
- energy-balance / weight analysis.

The native chart consumes the same current-range/physiology-backed engine models used by web rather than recreating calculations in the renderer.

### Projection

`NativeProjectionChart.tsx` consumes the canonical projection engine chart payload and renders baseline, sustainable and adaptive paths plus the target reference line. Week/date axis intent is inherited from the shared presentation model; no projection formula is duplicated in the native renderer.

## Native interaction and animation

`NativeCartesianChart.tsx` uses Gesture Handler for tap/pan inspection and Reanimated for chart entrance/crosshair motion. The crosshair stays UI-thread-owned while the selected React tooltip state is updated only when the nearest data-point index changes, avoiding a React update on every gesture frame.

The pan gesture uses horizontal activation / vertical failure offsets so chart scrubbing does not intentionally become a second vertical scroll owner inside native Insights/Projection lists.

Animations use `ReduceMotion.System` so chart presentation remains readable when system reduced motion is enabled.

## Accessibility

Native Cartesian charts expose an adjustable accessibility surface with increment/decrement actions so VoiceOver/TalkBack users can move point-by-point without relying on visual dragging. The accessible value is generated from each chart's real tooltip semantics.

Today progress rings expose progressbar labels/values. Trend cards also provide textual title/value/subtitle/footer content, so chart meaning is not color-only.

Formal VoiceOver/TalkBack device acceptance remains deferred.

## Theme / visual semantics

The native renderer resolves semantic chart tones from the existing fitmacros macro/theme roles and the established Insights/Projection series colors. It supports the current light/dark theme through theme-owned text/surface/grid/border colors while preserving macro and projection series identity.

## Web/PWA preservation

Recharts remains the web renderer. Phase 2G does not put Recharts into native and does not put native SVG implementation details into the Brain/domain layers. Existing web chart components now consume shared scale/presentation metadata where appropriate, reducing numerical drift without redesigning the web chart experience.

No `WebView`, `react-native-webview`, DOM, Capacitor or browser chart runtime is used for core native charts.

## Dependencies and native binary impact

Accepted `package.json` adds:

- `react-native-svg` `15.15.4`

The root `package-lock.json` remains intentionally unreconciled under the current user-authorized validation deferral. Later validation must regenerate the lock from the accepted `package.json`; the accepted dependency must not be removed merely to make the older lockfile agree.

A fresh native binary is required before runtime validation/release because Phase 2G adds a native dependency. This is not an EAS Update-only change against an older binary.

## Source validation

Dependency-free source gates:

```bash
npm run migration:phase2g:source:validate
npm run migration:phase2a2i:source:validate
```

The Phase 2G source audit verifies shared chart contracts, web/native renderer separation, React Native SVG ownership, real Today/Insights/Projection consumption, gesture/accessibility/reduced-motion hooks and absence of generated native roots.

Focused dependency-backed gate retained for the later validation campaign:

```bash
npm run migration:phase2g:validate
npm run migration:phase2a2i:validate
```

## Deferred evidence — not passed

The following remain explicitly open:

- root dependency/lock reconciliation and clean install;
- focused Phase 2G tests and strict project TypeScript with installed accepted dependencies;
- Expo Doctor / dependency compatibility;
- clean CNG generation with `react-native-svg`;
- local iOS/Android compile and launch;
- EAS development builds;
- real-device frame consistency on a recent iPhone and representative lower/mid Android;
- Insights 1Y/custom-range chart responsiveness and memory behavior with realistic data volume;
- touch scrub behavior while charts live inside native vertical lists;
- tooltip/crosshair correctness across rotation and dynamic layout changes;
- dark/light visual QA on physical/simulator native builds;
- system reduced-motion behavior;
- VoiceOver/TalkBack adjustable chart actions and progress-ring semantics;
- numerical screenshot/data parity checks against the same shared web view-model payloads.

No runtime/native/device/performance evidence above is represented as passed by this source checkpoint.

## Firebase deployment state

Phase 2G changes no Firebase resource and introduces no new Firebase deployment requirement.

The previously accumulated Functions deployment requirement from the accepted Phase 2A–2E corrective/Phase 2H work remains open separately and is not altered by Phase 2G.

## Stop boundary

Phase 2G ends here. Phase 2H and Phase 2I remain preserved as later already-implemented source checkpoints. Phase 2J and later phases are not started by this implementation.
