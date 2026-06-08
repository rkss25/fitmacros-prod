# fitmacros mobile + PWA QA matrix

Updated: 2026-06-05  
Phase: M-PWA-01 — Evidence Baseline and Live-Device QA Matrix

## Purpose

This matrix records the manual/browser/device evidence needed before changing more PWA or mobile runtime code.

The current source has a strong PWA foundation, but source review and static validation do not prove real Chrome DevTools installability, Android install behavior, iOS installed-PWA safe areas, keyboard behavior, stale-tab update prompts, deployed auth helper routing, or browser-cache behavior. Those items must be verified on real browsers and devices before later phases change service-worker lifecycle, automation, install prompts, overlays, performance, or offline UX.

## Scope boundary

M-PWA-01 is documentation and evidence tracking only.

Allowed in this phase:

- Record source-code verified status.
- Record manual QA requirements.
- Separate deployment/browser-cache issues from source implementation blockers.
- Capture expected evidence for live-device/browser validation.
- Record blockers and classify them before changing runtime code.

Not allowed in this phase unless separately approved:

- Service-worker rewrites or cache strategy changes.
- Playwright, Lighthouse, Workbox, bundle analyzer, or package changes.
- Install prompt productization beyond the existing approved surface.
- Overlay/composer refactors.
- Offline food logging, queued writes, or offline write sync.
- Firebase rules, Firebase architecture, Firestore transport, billing, ads, analytics semantics, simulator math, macro calculations, food logging logic, Quick Log behavior, Meals/template behavior, onboarding, profile baseline, top nav behavior, bottom nav behavior, or toast visual design.

## Status and classification legend

### Verification type

| Verification type | Meaning |
| --- | --- |
| Source-verified | Verified from repo files, validation scripts, or tests. |
| Browser-verified | Must be checked in a local or deployed browser session. |
| Deployment-verified | Must be checked against the deployed Vercel/Firebase environment because headers, service-worker cache state, auth redirects, and old-tab behavior depend on deployment. |

### Result status

| Result | Meaning |
| --- | --- |
| Not started | Evidence has not been captured yet. |
| Pass | Expected result was observed and evidence was captured. |
| Fail | Expected result was not observed. Classify before coding. |
| Blocked | QA cannot be completed because setup, account access, deployment, or device access is missing. |
| N/A | Scenario does not apply to the tested browser/device. |

### Issue classification

| Classification | Use when |
| --- | --- |
| Source-code verified status | The repo already contains the implementation contract, but live proof is still needed. |
| Manual QA required | The behavior needs device/browser/deployment evidence and no source blocker is confirmed yet. |
| Deployed/browser-cache issue | The source appears correct, but the deployed environment, headers, stale caches, or browser install state may be wrong. |
| In-scope blocker | A documentation/checklist blocker prevents this QA matrix from being useful. Fix inside M-PWA-01. |
| Real implementation blocker | Source/runtime behavior is proven wrong and must be fixed in a later approved implementation step unless it blocks M-PWA-01 itself. |
| Phase change request | The finding belongs to M-PWA-02 through M-PWA-09 and requires approval before implementation. |
| Emergency stabilization | The app is crashing, blank-screening, losing data, or blocking login/logging. Stop and stabilize only the emergency scope. |
| Defer to later M-PWA phase | Valid enhancement, but not needed for M-PWA-01 acceptance. |

## Current source-code verified baseline

This table records what the uploaded repo already provides before live QA. It does not replace browser/device evidence.

| Area | Current source-code status | Verification type | Files to inspect | M-PWA-01 classification | Notes |
| --- | --- | --- | --- | --- | --- |
| Manifest | Present with app identity, standalone display, start URL, scope, icons, maskable icon, and shortcuts. | Source-verified | `public/manifest.webmanifest` | Source-code verified status | Chrome DevTools still needs to confirm installability presentation. |
| Platform metadata | Manifest link, theme color metadata, Apple mobile web app capable metadata, and Apple touch icon are present. | Source-verified | `index.html` | Source-code verified status | iOS launch behavior still needs real-device QA. |
| Icons | 192, 512, maskable, Apple touch, and brand assets are present. | Source-verified | `public/icons/*`, `public/brand/*` | Source-code verified status | Android/iOS visual clipping must be checked after install. |
| Service worker | Conservative production worker exists with offline fallback, runtime cache, network-only exclusions, content-type guards, and `SKIP_WAITING`. | Source-verified | `public/sw.js` | Source-code verified status | Lifecycle/version hardening belongs to M-PWA-03, not M-PWA-01. |
| Service-worker registration | Production-only registration after page load; development cleanup for stale fitmacros service workers/caches. | Source-verified | `src/lib/pwa/registerServiceWorker.js` | Source-code verified status | Do not change registration during M-PWA-01. |
| Update prompt path | Waiting service worker is surfaced through shared toast/update event path with user-triggered reload. | Source-verified | `src/lib/pwa/pwaUpdateEvents.js`, `src/components/system/NetworkStatusBanner.jsx` | Source-code verified status | Deployment stale-tab QA required. |
| Install prompt lifecycle | Captures `beforeinstallprompt`, tracks prompt status, exposes controlled install action and iOS guidance path. | Source-verified | `src/lib/pwa/installPromptStore.js`, `src/lib/hooks/usePwaInstallPrompt.js`, `src/features/more/MoreOverlay.jsx`, `src/features/more/PwaInstallHelpScreen.jsx` | Source-code verified status | Productized prompt timing belongs to M-PWA-08. |
| Offline fallback | Branded fallback exists and avoids promising offline food logging. | Source-verified | `public/offline.html` | Source-code verified status | Offline logged-in behavior must be validated calmly. |
| Mobile viewport hardening | VisualViewport/app-height/keyboard/safe-area helpers exist. | Source-verified | `src/lib/hooks/useMobileViewportHardening.js`, `src/lib/ui/mobileViewport.js` | Source-code verified status | Real iOS/Android keyboard and installed-PWA QA required. |
| Shared chrome | Authenticated top/bottom chrome and safe-area behavior are centralized in shared layout layers. | Source-verified | `src/components/layout/ContentFrame.jsx`, `src/components/layout/TopNav.module.css`, `src/components/layout/BottomNav.module.css`, `src/styles/tokens.css` | Source-code verified status | Do not add screen-specific safe-area hacks. |
| Connection-aware preloading | Heavy route preload is skipped/deferred for constrained connections. | Source-verified | `src/components/layout/AppShell.jsx`, `src/lib/pwa/pwaRuntime.js` | Source-code verified status | Manual slow/SaveData browser QA required. |
| Protected route SEO headers | Protected routes are configured with noindex/noarchive headers. | Source-verified | `vercel.json` | Source-code verified status | Must verify deployed headers. |
| Google auth helper path | `/__/auth` helper rewrite/CSP exception is configured before SPA fallback. | Source-verified | `vercel.json` | Source-code verified status | Must verify deployed Google redirect login. |
| PWA validation scripts | Static asset and runtime contract validation scripts exist. | Source-verified | `scripts/validate-pwa-assets.mjs`, `scripts/validate-pwa-runtime.mjs`, `package.json` | Source-code verified status | `npm run pwa:validate` remains the source-level gate. |

## Manual QA evidence matrix

Use one row per device/browser run. Duplicate rows when a scenario is tested on multiple devices or deployments.

| ID | Test scenario | Device/browser | Setup / precondition | Steps | Expected result | Evidence to capture | Verification type | Current result | Notes / owner / date |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| M-PWA-01-001 | Chrome DevTools Application > Manifest validation | Desktop Chrome on deployed production URL | Fresh production deploy; clear old app data if needed. | Open DevTools > Application > Manifest. Inspect app name, icons, shortcuts, display, start URL, scope, and installability notes. | Manifest is valid; app name, icons, shortcuts, `display`, `start_url`, and `scope` appear correctly. No blocking installability error appears. | Screenshot of Manifest panel and any installability warnings. | Browser-verified | Not started | Manual QA required. |
| M-PWA-01-002 | Android Chrome install | Android Chrome on real device | Use deployed production URL; uninstall old home-screen fitmacros copy first if needed. | Open app, sign in if needed, open browser install prompt/menu install, complete install. | Android Chrome install works; home-screen icon is not clipped; installed app is created. | Screen recording or screenshots of install prompt, home-screen icon, and installed app entry. | Deployment-verified | Not started | Manual QA required. |
| M-PWA-01-003 | Android installed PWA launch | Android installed PWA | App installed from M-PWA-01-002. | Launch installed app from home screen. Navigate to Today, Quick Log, Meals, History, and More. | Installed Android PWA opens correctly; it does not show excessive iOS-style top spacing; content scrolls between fixed navs. | Screenshots of Today and More in installed app; note URL/display mode if observable. | Deployment-verified | Not started | Manual QA required. |
| M-PWA-01-004 | iOS Safari install guidance | iPhone Safari | Use deployed production URL; app not installed yet. | Open More > Install App or equivalent install guidance entry. | iOS Safari install guidance is available where native prompt is not available. Copy should guide Add to Home Screen without pretending there is a native prompt. | Screenshot of More install entry and guidance screen. | Browser-verified | Not started | Manual QA required. |
| M-PWA-01-005 | Installed iOS PWA launch safe area | iPhone installed PWA | Add app to Home Screen from Safari. | Launch from home screen. Visit Today, Quick Log, Meals, History, and More. | Installed iOS PWA does not overlap the top nav/status area; bottom nav sits correctly and mask remains intact. | Screenshots of top nav/status area and bottom nav/home indicator area. | Deployment-verified | Not started | Manual QA required. |
| M-PWA-01-006 | Bottom nav mask integrity | iPhone installed PWA and Android installed PWA | Installed app from both platforms. | Scroll long content on Today, History, Quick Log, and Meals to the bottom. | Bottom nav sits correctly; solid lower mask remains intact; final content can scroll above nav and is not trapped underneath. | Screenshots near bottom of long pages. | Deployment-verified | Not started | Manual QA required. |
| M-PWA-01-007 | Offline launch with cached shell | Desktop Chrome and Android installed PWA | First load app online so service worker/cache can install. | Switch browser/device offline. Relaunch or refresh installed app. | Offline launch shows cached shell or offline fallback without promising offline food logging. | Screenshot of cached shell or offline fallback page. | Deployment-verified | Not started | Manual QA required. |
| M-PWA-01-008 | Offline while logged in | Desktop Chrome, Android Chrome, and iPhone Safari/installed PWA | Log in online first; keep a protected route open. | Switch offline. Navigate between already-open app surfaces and try an action that needs network without saving test data permanently. | Offline while logged in uses shared toast calmly and does not show ugly inline Firestore errors. No queued/offline food logging is promised. | Screenshot/recording of toast and any blocked network action. | Deployment-verified | Not started | Manual QA required. |
| M-PWA-01-009 | New deployment while tab is open | Desktop Chrome and one mobile browser | Open production app before deploying a new version; keep tab open on a normal app screen. | Deploy a new version. Return to the old tab after deployment. Wait or focus/refresh as needed based on browser lifecycle. | New deployment while tab is open shows update toast once when a waiting worker/update is detected. | Screen recording or screenshots of update toast. | Deployment-verified | Not started | Manual QA required; distinguish source issue from browser update timing. |
| M-PWA-01-010 | Reload action applies update safely | Desktop Chrome and one mobile browser | Update toast visible from M-PWA-01-009. | Open a composer with unsaved work, observe prompt behavior, then choose Reload only when safe. | Reload action activates update without silently interrupting composer work. User action controls reload. | Screen recording showing update toast and reload action. | Deployment-verified | Not started | Manual QA required. |
| M-PWA-01-011 | Quick Log composer keyboard behavior | iPhone Safari, iPhone installed PWA, Android Chrome | Logged-in account; Quick Log accessible. | Open Quick Log composer. Focus food name, calories, protein, carbs, fat, and any date/selector fields. Type with keyboard open. | Quick Log composer with keyboard keeps focused fields visible; footer controls remain usable; background does not scroll incorrectly. | Screen recording while moving through fields. | Browser-verified / Deployment-verified | Not started | Manual QA required. |
| M-PWA-01-012 | Meals composer keyboard behavior | iPhone Safari, iPhone installed PWA, Android Chrome | Logged-in account; Meals accessible. | Open add/edit meal composer. Focus template name and nutrition fields. Type with keyboard open. | Meals composer with keyboard keeps focused fields visible; footer controls remain usable; background does not scroll incorrectly. | Screen recording while moving through fields. | Browser-verified / Deployment-verified | Not started | Manual QA required. |
| M-PWA-01-013 | Toast above composer and blurred overlays | Mobile browser and desktop narrow viewport | Use a flow that can show a shared toast while a composer/overlay is open. | Open composer, trigger a safe toast, observe layering and sharpness. | Toast stays sharp/frontmost above composer and blurred overlays. Toast should not be hidden or blurred by backdrop. | Screenshot or recording of toast over composer. | Browser-verified | Not started | Manual QA required. |
| M-PWA-01-014 | Slow/SaveData connection behavior | Chrome DevTools throttling and Android Chrome if SaveData is available | Enable slow connection or SaveData simulation. | Load app and navigate between Today, Quick Log, Meals, Insights, Projection/Simulator, and More. | Slow/SaveData connection skips or defers heavy route preloading while core routes still navigate. No user-facing preload error appears. | DevTools network screenshot or notes showing route navigation and skipped/deferred heavy preload behavior. | Browser-verified | Not started | Manual QA required. |
| M-PWA-01-015 | Protected route SEO/noindex behavior | Deployed production URL with curl/browser headers | Production deploy available. | Inspect headers for protected routes such as `/today`, `/history`, `/quick-log`, `/meals`, `/insights`, `/profile`, and `/more`. | Protected routes remain `noindex`, `nofollow`, and `noarchive` via headers. | Header output or screenshot of response headers. | Deployment-verified | Not started | Manual QA required. |
| M-PWA-01-016 | Google auth redirect helper | Deployed production URL with Google sign-in configured | Signed-out browser/device; production Firebase auth config available. | Start Google sign-in flow. Complete redirect/popup flow. Observe `/__/auth` helper behavior. | Google auth redirect `/__/auth` helper path works and does not blank-screen because of CSP or SPA rewrites. User returns to the app normally. | Screen recording or screenshots of successful auth return; browser console screenshot only if there is a failure. | Deployment-verified | Not started | Manual QA required. |
| M-PWA-01-017 | Dark/light manifest and browser chrome color | Android Chrome and desktop Chrome | Test both OS/browser light and dark preference where possible. | Open installed/browser app and observe splash/browser chrome colors. | Theme and background colors look intentional enough for current foundation; any polish request is recorded for M-PWA-02. | Screenshots in light and dark preference. | Browser-verified / Deployment-verified | Not started | Defer polish to M-PWA-02 unless there is a blocker. |
| M-PWA-01-018 | Offline fallback copy boundary | Desktop Chrome Application/Network offline and mobile installed PWA | App visited once online. | Force offline and navigate to a not-yet-cached route or refresh. | Offline fallback clearly says live account data/logging needs connection and does not promise offline food logging. | Screenshot of offline fallback. | Browser-verified / Deployment-verified | Not started | Manual QA required. |

## Evidence capture standard

For every manual QA run, capture:

- Date tested.
- Deployed URL or commit/package label.
- Device model and OS version.
- Browser and browser version.
- Display mode: browser tab, Android installed PWA, iOS installed PWA, or desktop installed app.
- Screenshots or screen recordings for visual/layout scenarios.
- DevTools screenshots or header output for manifest, service worker, cache, noindex, and auth-helper checks.
- Console/network errors only when a failure occurs; do not treat expected offline/network-only requests as product blockers without classification.

Recommended evidence locations:

- Keep heavy screenshots/videos outside the repo unless a release evidence folder is explicitly approved.
- Store short textual results in this matrix or in the release QA notes.
- If evidence files are later committed, place them in an approved docs evidence folder and avoid adding large videos to the repo.

## Failure triage rules

When a row fails, classify it before changing code.

1. Check whether the source contract already exists.
2. Clear browser/app install state and retest when stale service-worker/browser-cache behavior is plausible.
3. Compare browser tab behavior versus installed PWA behavior.
4. Check deployed headers and rewrites before changing source files.
5. If the issue is documentation/checklist clarity, fix it inside M-PWA-01.
6. If the issue requires runtime PWA changes, classify it as a phase change request unless it is an emergency stabilization issue.
7. Do not add offline writes, new notification surfaces, screen-specific safe-area hacks, or package dependencies as part of triage.

## Later-phase routing

| Finding type | Route to |
| --- | --- |
| Manifest screenshots, icon safe-zone polish, richer install presentation | M-PWA-02 |
| Generated service-worker versioning, cache expiry/limits, periodic update checks | M-PWA-03 |
| Offline read-only clarity and consistent offline copy without queued writes | M-PWA-04 |
| Playwright/Lighthouse/mobile browser automation | M-PWA-05 |
| Shared overlay/sheet behavior contract | M-PWA-06 |
| Bundle ownership, import graph, route lazy-boundary protection | M-PWA-07 |
| Usage-gated install prompt productization and measurement | M-PWA-08 |
| Offline write sync architecture with idempotency, replay, conflict handling, and observability | M-PWA-09 architecture only |
| Final mobile/PWA release closure, go/no-go evidence, and rollout checklist | M-PWA-10 |

## M-PWA-01 acceptance criteria

M-PWA-01 is complete when:

- The repo has a dedicated mobile/PWA QA matrix.
- Source-code verified status is separated from manual/browser/deployment verification.
- Manual QA scenarios include device/browser, setup, steps, expected result, evidence, pass/fail/notes placeholders, and verification type.
- Deployment/browser-cache issues are explicitly separated from real implementation blockers.
- Later-phase findings are documented without implementation.
- No runtime behavior, package dependency, Firebase, food logging, macro, nav, onboarding, billing, ads, analytics, or service-worker behavior is changed.


## M-PWA-10 final closure use

M-PWA-10 uses this matrix as the live-device evidence tracker. A source-level pass is not enough for release closure. Android installed PWA, iOS installed PWA/static fallback, desktop Chrome manifest validation, update recovery, offline startup, Install App page design, safe-area behavior, keyboard composers, and deployed auth/helper headers must be manually verified before mobile/PWA readiness is considered closed.

If a final QA row fails, classify it before coding. Do not mix release closure with new offline-write implementation, Firebase rules changes, package dependencies, food logging logic, or unrelated UI redesign.
