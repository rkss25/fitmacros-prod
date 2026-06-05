# fitmacros M-PWA-02 installability presentation audit

Updated: 2026-06-05  
Phase: M-PWA-02 — Installability Polish and App-Store-Like Presentation

## Purpose

M-PWA-02 verifies the installed-app presentation layer after the M-PWA-01 evidence baseline. The goal is to polish only the manifest/icon/install presentation contract when the current repo proves a source-level gap exists.

This phase must not change service-worker lifecycle, offline write behavior, install prompt productization, analytics semantics, package dependencies, Firebase behavior, food logging, macro math, app navigation, or toast visual design.

## Audit-first result

The current source already has the expected installability presentation foundation:

- `public/manifest.webmanifest` uses lowercase `fitmacros` for `name` and `short_name`.
- The manifest has `id`, `description`, `start_url`, `scope`, `standalone` display, `display_override`, `portrait-primary` orientation, colors, language, categories, icons, maskable icon, and shortcuts.
- `index.html` links the manifest, dark and light `theme-color` metadata, Apple mobile metadata, and the Apple touch icon.
- Required install icons exist at 192x192, 512x512, maskable 512x512, and Apple touch 180x180 sizes.
- Core shortcuts exist for Today, Quick Log, and Meals.

No manifest field replacement, icon redraw, screenshot asset addition, or runtime install prompt change was needed in this phase.

## Source-verified presentation inventory

| Area | Current status | Evidence | M-PWA-02 action |
| --- | --- | --- | --- |
| App identity | Uses lowercase `fitmacros` in manifest and Apple title metadata. | `public/manifest.webmanifest`, `index.html` | Preserve. |
| Launch URL | Installed app opens `/today?source=pwa`. | `start_url` | Preserve; live Android/iOS launch still needs device QA. |
| Scope | Manifest scope is `/`. | `scope` | Preserve. |
| Display mode | Manifest uses `standalone` and keeps `standalone` in `display_override`. | `display`, `display_override` | Preserve. |
| Orientation | Manifest uses `portrait-primary`. | `orientation` | Preserve. |
| Theme colors | Manifest has install-shell colors; `index.html` has dark and light browser theme-color metadata. | `theme_color`, `background_color`, `index.html` | Preserve; browser chrome appearance still needs manual QA. |
| Icons | Manifest references 192x192 and 512x512 PNG icons with `purpose: any`. | `public/icons/*`, validation script | Preserve. |
| Maskable icon | Manifest references 512x512 PNG icon with `purpose: maskable`. | `public/icons/fitmacros-maskable-512.png`, validation script | Preserve; visual clipping still needs Android install QA. |
| Apple touch icon | `index.html` references a 180x180 PNG Apple touch icon. | `public/icons/apple-touch-icon.png`, validation script | Preserve; home-screen rendering still needs iOS QA. |
| Shortcuts | Today, Quick Log, and Meals shortcuts exist and use the 192x192 icon. | `shortcuts` | Preserve. |
| Screenshots | No manifest screenshots are present. | Manifest source review | No change. Screenshot assets require product approval and actual capture assets before adding. |

## Validation hardening added in this phase

`scripts/validate-pwa-assets.mjs` now validates installability presentation more precisely without adding dependencies:

- Required PNG files must have valid PNG signatures.
- Required PNG dimensions must match the manifest/Apple contract.
- Manifest `id`, `start_url`, `display_override`, `orientation`, `lang`, `dir`, categories, colors, icon metadata, and shortcut metadata are checked.
- Apple title and light theme-color metadata are checked in `index.html`.

This improves release confidence while keeping app runtime behavior unchanged.

## Manual QA still required

Source validation cannot prove installed-app presentation inside real browser shells. Complete the M-PWA-01 QA matrix after deployment for:

- Chrome DevTools Application > Manifest installability display.
- Android Chrome install prompt and installed icon appearance.
- Android installed PWA launch and top/bottom chrome spacing.
- iOS Safari Add to Home Screen guidance.
- iOS home-screen icon appearance.
- Installed iOS PWA launch and safe-area behavior.
- Dark/light browser theme-color behavior.

Record evidence in `docs/dev-rule/mobile-pwa-qa-matrix.md`.

## Deferred by design

Do not implement these inside M-PWA-02 without separate approval:

- Manifest screenshots or richer store-like media assets.
- Icon redesigns or generated replacement icon sets.
- Productized install prompts outside the approved More menu surface.
- Install-prompt analytics, dismissal TTL changes, or consent tracking changes.
- Service-worker lifecycle/cache changes.
- Playwright, Lighthouse, bundle analyzer, Workbox, or new dependencies.

## Completion criteria

M-PWA-02 is complete when:

- Source audit confirms the current manifest/icon presentation contract.
- `npm run pwa:validate` verifies metadata and icon dimensions.
- No runtime or package changes are made.
- Remaining install presentation risks are captured as manual QA or deferred later-phase items.
