# fitmacros PWA current implementation

Updated: 2026-06-28

This validator-backed document records the current PWA runtime, installability, mobile shell, and overlay/sheet contract. It is intentionally kept because `mobile:validate` and `overlay:validate` assert key phrases from this file.

## Runtime and offline shell

- Service worker update, cache trimming, network-only Firebase/Auth paths, and deployment recovery behavior are owned by the existing PWA runtime files.
- `npm run pwa:runtime` validates the runtime contract.
- Runtime recovery copy must stay concise and avoid stacking queued toasts over blocking recovery screens.

## Install App surface

- The More menu keeps a stable `Install App` row.
- Install prompt measurement remains local only.
- The Install App help page uses the shared public document shell.
- App Store and Google Play native versions are still coming soon; the repo-side Capacitor baseline exists, but store builds are not released.
- `npm run install:validate` validates this contract.

## Mobile shell

The current mobile shell contract covers:

- fixed bottom navigation
- sticky top navigation inside the content frame
- safe-area spacing
- keyboard and visual viewport handling
- no horizontal overflow
- route coverage for `/today`, `/quick-log`, `/meals`, `/history`, `/insights`, and `/more`
- viewport smoke coverage for 390x844, 430x932, 768x1024, and desktop narrow behavior
- future Playwright/Lighthouse checks only when explicitly approved

Keep these phrases because validators check them: Mobile shell, Playwright/Lighthouse, 390x844, 430x932, 768x1024, desktop narrow.

## Shared overlay/sheet behavior

Shared overlay/sheet behavior is owned by shared primitives, not screen-specific hacks.

Required owners:

- DialogOverlay
- SheetOverlay
- BottomComposer
- useOverlayScrollLock
- safe-area handling
- keyboard handling
- focus trap behavior

No screen-specific PWA safe-area hacks should be added for composer, dialog, or sheet issues unless the shared layer cannot own the fix.

## Camera/composer guardrails

- Camera composer behavior remains shared through `CameraComposerView` and `InAppCameraPanel`.
- Camera guides must stay centered and use current accent tokens rather than hardcoded camera greens.
- Scanner provider, Gemini flow, barcode lookup, quota, and save behavior are not part of PWA shell cleanup unless explicitly requested.

## PWA/native route access

Installed PWA/native guest sessions are app-first:

- marketing routes and `/` redirect to `/login`
- support/legal/contact/account utility pages remain available
- authenticated marketing deep links settle to `/today`

The detailed screen matrix lives in `pwa-screen-finalization-and-native-mobile-plan.md`. Capacitor baseline details live in `capacitor-native-baseline.md`.

## Validation

Run where relevant:

```bash
npm run pwa:runtime
npm run install:validate
npm run overlay:validate
npm run mobile:validate
npm run capacitor:validate
npm run pwa:screen-access
```


## 2026-07-01 Phase 3 native shell addendum

Capacitor native sessions are now treated as first-class mobile viewport hardening targets even if emulator/WebView touch hints are incomplete. The shared hook publishes `data-capacitor-native` and `data-native-platform` on the root document, and shared nav CSS responds to keyboard-open and mobile-composer-open root state.

This keeps safe-area, keyboard, and composer chrome behavior in shared shell primitives instead of screen-specific native fixes.
