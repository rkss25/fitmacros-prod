# M-PWA-10 — Final mobile/PWA release QA closure

Date: 2026-06-07
Status: Release-closure checklist and go/no-go contract. No runtime implementation.

## Purpose

M-PWA-10 closes the mobile/PWA readiness track by defining the final manual QA gate before treating the mobile/PWA work as release-ready. This phase does not add new features. It makes the release decision explicit and prevents future phases from mixing unrelated fixes into mobile/PWA closure.

## Release closure principle

A phase is not release-ready because source validation passes alone. Mobile/PWA readiness requires both:

1. source validation passing in the repo;
2. live browser/device evidence on Android, iOS, and desktop web.

If live QA fails, classify the finding before coding:

- deployment/browser-cache issue;
- real implementation blocker;
- emergency stabilization;
- later enhancement;
- out-of-scope product change.

## Required source validation gate

Run this full gate before release closure:

```bash
npm ci --prefer-offline --ignore-scripts --no-audit --no-fund --loglevel=error
npm run lint
npm run build
npm run performance:validate
npm run pwa:validate
npm run mobile:validate
npm run test:mobile
npm run lint:typography
npm run lint:typography:contrast
npm run readiness:style-ownership
node ./scripts/check-generated-artifacts.mjs
```

`readiness:style-ownership` may remain informational unless it reports a new failure state. Do not claim release closure if any required command fails.

## Required live QA matrix

Complete these rows from `docs/dev-rule/mobile-pwa-qa-matrix.md` before release closure:

| Area | Required device/browser evidence |
| --- | --- |
| Manifest/installability | Chrome DevTools Application panel on deployed URL. |
| Android install | Android Chrome install, home-screen icon, installed PWA launch. |
| iOS install | Safari Add to Home Screen, home-screen icon, installed PWA launch. |
| Install App page | More > Install App is always visible and uses public-page design language. |
| Android offline startup | Installed PWA opens offline recovery, suppresses toast, and recovers after reconnect according to the approved flow. |
| iOS static fallback | Static fallback uses the same approved offline design and escapes fallback state after reconnect. |
| Startup update | Update detected before app-shell entry auto-recovers without showing a manual reload prompt. |
| In-app update | Update detected after app-shell entry uses the shared toast master and does not interrupt composer work. |
| Toast gating | Passive toasts show only after the user has entered the app shell. |
| Safe area | iOS and Android installed PWA top/bottom chrome do not overlap status/home areas. |
| Keyboard composers | Quick Log and Meals composer fields remain visible with keyboard open. |
| Overlay lock | More, Premium, Projection Report, and BottomComposer prevent background scroll leakage. |
| Slow/SaveData | Heavy route preloading is skipped/deferred while core routes still navigate. |
| Protected SEO | Protected routes keep noindex/nofollow/noarchive headers. |
| Google auth helper | `/__/auth` redirect helper works on deployed app and does not blank-screen. |

## Go/no-go rules

### Release can proceed when

- all required source validation commands pass;
- Android and iOS installed-PWA launch paths are manually verified;
- install icon alignment and home-screen appearance are accepted;
- offline startup/fallback behavior is accepted on both Android and iOS;
- update behavior is accepted for startup and in-app states;
- no passive toast appears before app-shell entry;
- no runtime recovery loop or automatic flicker is observed;
- no ugly inline Firestore/network errors appear during passive offline states;
- no offline writes or queued operations are present.

### Release must stop when

- installed PWA cannot launch on Android or iOS;
- iOS fallback gets stuck after reconnect;
- Android or iOS enters reload/flicker loops;
- update recovery interrupts user work after app-shell entry;
- passive system toasts appear over blocking startup/recovery screens;
- food logging creates duplicates;
- offline writes are queued without the approved M-PWA-09 architecture being implemented;
- Google auth redirect breaks on deployed app;
- protected routes become indexable.

## Approved message boundary

Passive high-level system toasts should remain short and centralized through the toast master:

```text
You are currently offline.
A newer version is available.
```

User-initiated failures may remain concise:

```text
Save failed.
Log failed.
Delete failed.
```

Do not add another notification family for PWA/install/offline/update behavior. Startup and static fallback states are recovery screens, not toast surfaces.

## M-PWA-10 acceptance criteria

M-PWA-10 is complete when:

- this release closure checklist exists in the repo;
- `docs/dev-rule/mobile-pwa-qa-matrix.md` references M-PWA-10 as the final closure gate;
- `docs/dev-rule/pwa-installability-and-offline-shell.md` links the M-PWA-09 and M-PWA-10 records;
- no runtime behavior, package files, Firebase rules, food logging, macro math, billing, ads, analytics semantics, nav behavior, onboarding, or profile behavior is changed.
