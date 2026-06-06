# M-PWA-05 — Mobile/Browser Automation

Date: 2026-06-06

## Purpose

M-PWA-05 converts the manual mobile/PWA risks from `mobile-pwa-qa-matrix.md` into repeatable repo-local checks without adding new package dependencies. This phase is an automation foundation that uses the current Vite/Vitest/Node toolchain already approved in the repo.

No package dependency was added. Playwright/Lighthouse browser automation remains a later optional enhancement that requires explicit package-change approval.

## Automated coverage added

### `npm run mobile:validate`

Runs `scripts/validate-mobile-browser-smoke.mjs`, which statically validates the shared mobile/browser shell contract:

- test coverage exists for mobile shell and composer smoke cases;
- the viewport matrix includes `390x844`, `430x932`, `768x1024`, and desktop narrow `1024x768`;
- the route smoke set documents `/today`, `/quick-log`, `/meals`, `/history`, `/insights`, and `/more`;
- BottomNav remains fixed, bottom anchored, token-driven, and owns its lower mask;
- ContentFrame owns horizontal overflow prevention and bottom scroll padding;
- TopNav remains sticky inside ContentFrame;
- BottomComposer uses stable viewport height and shared bottom safe-area tokens;
- ToastNotice owns its own layering;
- runtime recovery uses dynamic viewport height;
- mobile viewport hardening still observes `visualViewport`.

### `npm run test:mobile`

Runs the static mobile/browser validation plus targeted Vitest smoke coverage:

- `src/components/layout/MobileBrowserSmoke.test.jsx`
- `src/components/ui/BottomComposer.mobileSmoke.test.jsx`
- `src/lib/ui/mobileViewport.test.js`
- `src/components/layout/PwaSafeArea.layout.test.js`
- `src/components/system/RuntimeFallbackScreen.test.jsx`

## Viewport matrix

| Viewport | Purpose |
| --- | --- |
| `390x844` | iPhone-class mobile viewport |
| `430x932` | larger iPhone/Android-class mobile viewport |
| `768x1024` | tablet portrait / narrow desktop boundary |
| `1024x768` | desktop narrow fallback boundary |

## Scope boundaries

M-PWA-05 does not change runtime product behavior. It adds guardrails around the shared mobile/browser shell and keeps the current architecture intact.

Not changed:

- no Playwright/Lighthouse dependency;
- no package dependency versions;
- no service-worker behavior;
- no offline writes;
- no Firebase rules/data contract;
- no food logging, Quick Log, Meals/templates, simulator, macro math, billing, ads, analytics, onboarding, profile, nav redesign, or toast visual redesign.

## Manual QA that still remains

These checks still require real browser/device evidence until Playwright/Lighthouse or equivalent tooling is explicitly approved:

- real Android installed PWA launch;
- real iOS installed PWA launch;
- Chrome DevTools Application panel installability state;
- real keyboard behavior in Safari/Chrome with Quick Log and Meals composers;
- real update prompt behavior after deployment;
- real offline fallback behavior in installed PWAs;
- screenshots/video evidence for visual placement and safe-area behavior.

## Next phase

After M-PWA-05, the next roadmap phase is M-PWA-06 — Shared Overlay and Sheet Behavior Contract.
