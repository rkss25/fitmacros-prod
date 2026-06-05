# M-PWA-03B — iOS Installed PWA Bottom Nav Initial Position Fix

Date: 2026-06-05

## Purpose

Fix the live-device issue where the installed iOS PWA initially opens with the bottom navigation sitting too high, then settles into the correct lower position only after the user drags/scrolls the viewport.

This is a shared shell/safe-area stabilization patch. It is not an offline UX phase, not an install prompt phase, and not a feature-screen change.

## Verified symptom

- Android installed PWA: bottom nav sits correctly at the bottom.
- iOS installed PWA: bottom nav initially sits high.
- After a small drag/scroll, the bottom nav moves down and remains correctly positioned for the rest of the session.

This points to an iOS standalone viewport/safe-area settling issue rather than a BottomNav feature issue.

## Root cause

The existing iOS installed-PWA fallback protected both top and bottom chrome by raising `--app-safe-area-bottom` to at least `20px`, then reused that fallback value for the visible bottom nav inset.

That was safe for avoiding the home indicator, but on real iOS PWA launch it could make the visible bottom nav float higher than necessary while WebKit was still settling the viewport. A user drag/scroll caused WebKit to refresh the visual viewport values, which made the layout appear correct afterward.

## Implementation

### Shared token change

`src/styles/tokens.css` now keeps the conservative iOS top/content fallback, but the visible bottom nav no longer uses the fallback bottom safe-area value.

The iOS installed-PWA visual bottom nav inset now uses the raw `env(safe-area-inset-bottom)` value capped to a compact value:

```css
--bottom-nav-visual-bottom-inset: max(var(--bottom-nav-edge-gap), min(var(--safe-area-bottom), 10px));
```

This keeps the nav near the actual bottom while allowing content/composer rails to keep reserving the safer `--app-safe-area-bottom` value.

### Viewport settling change

`src/lib/hooks/useMobileViewportHardening.js` now schedules a small set of delayed viewport refreshes for installed iOS PWA launch. This mirrors the correction that previously happened only after the user manually dragged/scrolls the viewport.

The hook also allows visual viewport scroll updates in installed iOS PWA mode even when the virtual keyboard is not open, so iOS viewport settling events can update the root CSS variables.

## Architecture placement

This belongs in the shared mobile/PWA shell layer:

- `tokens.css` owns safe-area and bottom-nav inset tokens.
- `useMobileViewportHardening.js` owns iOS standalone PWA viewport attributes and viewport CSS variables.
- `BottomNav` remains a consumer of shared tokens and was not changed.

No screen-specific margins, per-route hacks, or tab-specific CSS were added.

## Validation expectations

Source validation should confirm:

- Android does not inherit iOS fallback spacing.
- iOS installed PWA keeps the top fallback.
- iOS installed PWA visible bottom nav uses raw safe-area bottom, not the fallback app bottom safe area.
- The viewport hook performs delayed iOS standalone viewport settling.
- Bottom nav still remains fixed to `bottom: 0` with the shared lower mask intact.

Manual QA should confirm after deployment:

- iOS installed PWA opens with the bottom nav already near the bottom.
- No manual drag is needed to settle the bottom nav.
- Top nav/status area remains protected.
- Bottom nav mask remains visually intact.
- Keyboard behavior in Quick Log and Meals composers still keeps focused fields visible.
- Android installed PWA remains unchanged and does not gain iOS-style spacing.

## Explicit non-goals

This patch does not change:

- service-worker lifecycle or caching,
- offline UX or offline writes,
- install prompt behavior,
- package files or dependency versions,
- top nav behavior,
- BottomNav component markup,
- food logging, Meals/templates, Quick Log, simulator, macro math, billing, ads, analytics, Firebase, onboarding, or profile behavior.
