# Modernization Preview — MP-IH0 isolation and interaction evidence baseline

> Historical phase record. MP-IH1 later localized Camera, Media, Voice, and keyboard capability ownership under `src/modernization-preview/platform/**`; the current boundary state is documented in `modernization-preview-platform-localization.md`.

Updated: 2026-10-07

Baseline source of truth: 86ff56ec75296c59e164dbc742f8153168e52254

## Purpose

MP-IH0 establishes the stricter Modernization Preview isolation boundary and records the known interaction failures before capability or behavior changes begin.

Production code is not modified by MP-IH0. Camera, Media, Voice, keyboard, viewport, focus, modal, and form behavior remain unchanged in this phase.

## Boundary

Preview source may import Preview-local implementation, ordinary third-party libraries, the narrow Expo Router entry adapter, and explicitly classified shared static assets.

New implementation imports from src/components/**, src/features/**, src/platform/**, src/runtime/**, src/stores/**, src/domain/**, and src/core/** are denied by default.

The boundary validator uses the TypeScript parser to resolve import declarations, export-from declarations, static require calls, literal dynamic imports, relative paths, and @/ aliases.

## Temporary exact debt

There are 8 temporary exact debt edges:

1. Overlays.tsx -> production Camera preview.
2. Overlays.tsx -> production Camera capture contract.
3. Overlays.tsx -> production keyboard viewport hook.
4. Overlays.tsx -> production media picker.
5. VoiceCaptureComposer.tsx -> production Voice capture hook.
6. VoiceCaptureComposer.tsx -> production keyboard viewport hook.
7. PreviewDeepPageScreen.tsx -> production Terms JSON.
8. PreviewDeepPageScreen.tsx -> production Privacy JSON.

These are finite migration debt, not target architecture. Each exception is exact by importer and resolved target. When an edge is removed, its exception must be removed in the same change.

## Shared static assets

The current Preview uses 26 shared static assets: 1 brand image, 21 food photos, and 4 food icons.

These are read-only presentation inputs, not production implementation coupling. MP-IH0 allows only the exact current manifest. Copies should not be created merely to improve an isolation score.

## App-host dependencies

App-host dependencies are classified separately from Preview imports:

- Expo Router route/root hosting.
- SafeAreaProvider.
- NativeInteractionProvider root gesture/KeyboardProvider bootstrap.
- GlobalViewportRuntime installed-iOS-PWA host correction.
- GlobalViewportInstrumentation opt-in diagnostics.

These host responsibilities do not authorize Preview feature code to import production runtime implementation.

## Interaction evidence

The executable Preview test area records:

- Barcode focus-before-typing visibility.
- portrait -> landscape baseline reset.
- landscape -> portrait baseline reset.
- window/split-screen resize without keyboard.
- VisualViewport keyboard open/close.
- keyboard open during orientation change.

The tests also pin the two verified source mechanisms: Barcode currently gates footer lift on focus plus keyboard visibility, and the currently consumed production keyboard hooks retain a maximum-ever stable viewport height.

Those source-evidence assertions are temporary. Later phases must replace them with behavioral tests for the corrected Preview-local implementation.

## Validation ownership

MP-IH0 adds scripts/validate-modernization-preview-boundary.mjs, wires it into Modernization Preview source validation, adds the testing directory to modernization:preview:test, and revises cross-platform validation so production Camera/Keyboard/Audio/Media source is no longer treated as the permanent Modernization implementation target.

The boundary validator self-tests local imports, third-party imports, forbidden service SDKs, narrow Expo Router hosting, rejected production implementation imports, exact temporary debt, approved shared static assets, and rejected unclassified assets.

## Later ownership

MP-IH1 will create src/modernization-preview/platform/**.

MP-IH2 and later interaction phases will create src/modernization-preview/interaction/**.

MP-IH0 deliberately does not create placeholder implementation layers before they have behavior to own.

## Acceptance

MP-IH0 requires the new boundary to pass with only the 8 known debt edges and the exact 26 shared static assets, the interaction evidence matrix to be executable, existing Modernization validation to remain green, no UI/runtime behavior changes, and no production implementation modifications.

Runtime/browser/device evidence remains Pending.
