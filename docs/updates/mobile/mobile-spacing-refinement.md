# Mobile spacing refinement

Updated: 2026-07-03

## Scope

This note records the Phase 0 through Phase 2 implementation from the mobile spacing audit. The goal is to make authenticated mobile screens feel easier to use and more breathable without changing screen layout, route structure, billing logic, native RevenueCat behavior, Firebase Functions, or feature behavior.

## Phase 0 — measurement and guardrail pass

Status: implemented as a code-verified guardrail pass.

Verified shared owners:

- `src/styles/tokens.css` owns bottom navigation size/lift, content clearance, sticky-region rhythm, and ad-slot surface tokens.
- `src/components/layout/BottomNav.module.css` consumes the bottom-nav tokens and owns the visible navigation pill.
- `src/components/layout/ContentFrame.module.css` consumes the bottom-nav clearance token so scrollable content stays aligned with the fixed nav.
- `src/components/layout/ScreenScaffold.module.css` owns shared sticky stack / sticky panel rhythm used by Quick Log, Meals, History, and Insights.
- `src/components/ads/AdSlot.module.css` owns the reusable ad-slot surface treatment without changing ad placement business logic.

Guardrails added/updated:

- `src/components/layout/PwaSafeArea.layout.test.js` asserts the shared shell/scaffold token contract.
- `src/components/ads/AdSlot.test.jsx` asserts the ad slot uses the shared app card surface tokens.

## Phase 1 — bottom nav comfort fix

Status: implemented through shared shell tokens and existing BottomNav styles.

Current shared behavior:

- Web/base bottom nav pill height is `64px`.
- Web/base visual edge gap is `18px`.
- Mobile bottom nav pill height is `68px`.
- Mobile visual edge gap is `28px`.
- Mobile icon size remains governed by `--bottom-nav-icon-size` and is `20px` on narrow screens.
- Content clearance is recalculated through `--bottom-nav-content-clearance` instead of per-screen padding.

Product intent:

- The bottom navigation now sits visibly higher on mobile/PWA and receives a clearer lift on wider web viewports.
- The change preserves the five-tab layout, route behavior, labels, active states, keyboard/composer hide behavior, and shared tap feedback.

## Phase 2 — sticky rail spacing cleanup

Status: implemented through existing shared scaffold and ad-slot styles.

Current shared behavior:

- Sticky wrapper bottom padding is owned by `--sticky-region-bottom-padding` and is `0px`, preventing duplicated sticky-to-content spacing.
- Base sticky item gap is `var(--section-gap)` so desktop/web Quick Log filter-to-ad spacing matches the Today ad rhythm.
- Mobile sticky item gap remains `var(--section-gap)`, so the Quick Log filter-to-ad spacing is no longer cramped and better matches the ad-to-content rhythm.
- Quick Log keeps `quickLogAfterSticky` inside the sticky stack as intended; the ad was not moved out of that section.
- Ad slot surface now uses the app card base surface: `--ad-slot-background: var(--main-background)`, with no visible border and the existing shared shadow token.

Product intent:

- Quick Log, Meals, History, and Insights continue using the same shared sticky scaffold rules.
- The Quick Log ad remains in the sticky/filter section, but it no longer visually sits too close to the filter card.
- The ad slot feels less heavy because its base matches other app cards rather than using a darker block.

## 2026-07-03 follow-up — top nav scroll-intent peek behavior

- Removed the previous idle-time top-nav reveal from the shared `ContentFrame` behavior. The top nav no longer appears just because the user paused, which prevents it from covering sticky Quick Log, Meals, History, or Insights controls during passive reading.
- Replaced the old tiny upward-scroll reveal with an intent threshold: small upward corrections stay hidden, while a meaningful cumulative upward scroll reveals the top nav as a temporary peek.
- Peeked top nav visibility is intentionally temporary. If the user does not interact with the top nav within 5 seconds after scroll settles, it hides again so it does not keep blocking sticky controls.
- Interacting with the top nav commits it to normal visible mode, while reaching the top of the page also restores normal visible mode.
- This behavior is owned by `src/components/layout/ContentFrame.jsx` and guarded by `ContentFrame.test.jsx` / `MobileBrowserSmoke.test.jsx`; individual screens should not implement their own top-nav timers or sticky-control offsets.

## Boundaries

This pass intentionally did not change:

- screen-specific layouts
- food row layouts
- ad placement business logic or ad inventory configuration
- billing / RevenueCat / Paddle logic
- Firebase Functions, Firestore rules, Storage rules, or indexes
- native manifests or native plugin setup
- onboarding, simulator math, analytics, or consent behavior

## Validation expectations

When this area is touched, run at minimum:

```bash
npm run lint
npm run lint:typography
npm run lint:typography:contrast
npm run button:validate
npm run baseline:validate
npm run mobile:validate
npm run test -- src/components/layout/PwaSafeArea.layout.test.js src/components/ads/AdSlot.test.jsx src/components/layout/ContentFrame.test.jsx src/components/layout/MobileBrowserSmoke.test.jsx --pool=forks --poolOptions.forks.singleFork=true
npm run build
```

Run `npm run cap:sync` before native app testing so the web bundle copied into iOS/Android includes the latest spacing and ad-surface CSS.

## 2026-07-03 follow-up — borderless ad slot and stronger nav lift

- Increased the shared bottom nav visual edge gap to `18px` on base/web and `28px` on mobile/PWA so the pill sits a little higher without moving route layout or adding per-screen padding.
- Moved the shared sticky item gap to `var(--section-gap)` at the base token level so Quick Log's sticky filter-to-ad spacing visually matches the Today ad spacing rhythm on wider web as well as mobile.
- Removed the visible ad-slot border while keeping the shared `--main-background` surface and existing shadow token.



## 2026-07-03 follow-up — bottom nav fade geometry

- Corrected the fade ownership after visual review showed content was still visible behind the bottom navigation. The actual content fade now lives on the shared scroll container in `ContentFrame.module.css`, because the scrolling content itself must be masked rather than only covered by a bottom-nav scrim.
- Added `--bottom-nav-content-mask-image`, which keeps content fully visible until the top of the bottom-nav vertical zone, fades it across the nav pill height, and makes it fully transparent by the bottom edge of the nav pill.
- The bottom safe-area / edge gap below the pill remains transparent after the fade completes, so rows, text, and cards should not remain readable behind or below the bottom nav.
- Kept the existing `BottomNav.module.css` scrim as a visual background fallback, but it is no longer the only mechanism responsible for hiding scrolling content.
- Mobile browser bottom-nav lift uses a normal narrow-screen edge gap, while installed PWA/native contexts keep the stronger app-like lift through root runtime attributes.

## 2026-09-10 follow-up — bottom nav fade removed

- Supersedes the 2026-07-03 bottom-nav fade geometry decision by explicit user request.
- Removed the `ContentFrame` scrolling-content mask and the `BottomNav` scrim/fade pseudo-element.
- Removed the now-unused shared bottom-nav fade/mask tokens.
- Preserved the fixed navigation pill, safe-area lift, keyboard/composer hide behavior, and physical bottom content clearance so content still ends above the navigation without being visually faded.
- Do not restore a bottom-nav fade during Phase 1 parity work unless the user explicitly requests it.
