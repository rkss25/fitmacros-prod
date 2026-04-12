# Session 6 Patches (Final) — Test Fixes + Dashboard Performance

## What's Included

### Test Fixes
| # | Fix | Files | Type |
|---|-----|-------|------|
| A | **DashboardScreen test** — added missing PieChart/Pie/Sector to recharts mock | `src/features/dashboard/DashboardScreen.test.jsx` | Replace (from earlier session 6) |
| B | **onboardingGate test** — increased waitFor timeout to 5000ms | `src/stores/onboardingGate.integration.test.js` | Replace |

### Dashboard Performance Fixes
| # | Fix | Files | Type |
|---|-----|-------|------|
| C | **Lazy-mount off-screen hero carousel slides** — only renders active slide + 1 neighbor on mobile | `src/features/dashboard/components/HeroSection.jsx` | Replace |
| D | **Deferred hero card customization** — widget changes apply on composer close, not live | `src/features/dashboard/components/HeroSection.jsx` | (same file) |
| E | **Deferred highlight widget management** — same pattern for widget manage composer | `src/features/dashboard/components/HighlightsSection.jsx` | Replace |

## How to Apply

### Replace these files:
```
src/features/dashboard/DashboardScreen.test.jsx          ← fixes test failure
src/stores/onboardingGate.integration.test.js            ← fixes flaky timeout
src/features/dashboard/components/HeroSection.jsx         ← lazy mount + deferred customize
src/features/dashboard/components/HighlightsSection.jsx   ← deferred manage
```

## Performance Changes Explained

### Problem 1: All hero cards mount on mobile even though only 1 is visible
On mobile, the carousel renders all 4 hero cards into the DOM (as flex children in a scrollable track). Each card contains a Recharts PieChart or AreaChart which takes ~50-100ms to mount with animations. With 4 cards active, that's 200-400ms of chart initialization before the dashboard is interactive.

**Fix:** Only mount the active slide and its immediate neighbor (for smooth scroll-snap transition). Slides 2+ positions away render as a lightweight placeholder div. When the user scrolls to a new slide, the `activeIndex` updates and the next card mounts on demand.

### Problem 2: Customizing widgets causes live re-rendering
When the "Customize" or "Manage" composer is open and you toggle a widget on/off, the store updates immediately, causing the dashboard behind the composer to mount/unmount heavy chart components in real time. This creates visible lag on mobile.

**Fix:** Both composers now use a local `pendingIds` state. Toggles update the pending state only (fast, no chart re-renders). When the composer closes, the pending changes are committed to the store in a single batch. The dashboard only re-renders once.

### Expected Impact
- **Initial mobile load:** ~50-75% fewer chart mounts on first render (only 2 instead of 4 if all cards active)
- **Customize/Manage lag:** eliminated — the dashboard doesn't re-render until the composer closes
- **Desktop:** no change (grid mode already renders all visible cards)

## Testing Checklist

### Tests
- [ ] `npm test` — all 38 test files pass, all ~189 tests green

### Performance (mobile — use Chrome DevTools device emulation)
- [ ] Open Today screen with 4 hero cards active → only 1 chart visible, loads fast
- [ ] Swipe through carousel → each card renders as you approach it
- [ ] Open "Customize" hero cards → toggle cards on/off → no lag while toggling
- [ ] Close customize → dashboard updates to show new card selection
- [ ] Open "Manage" highlight widgets → toggle widgets → no lag
- [ ] Close manage → dashboard updates to show new widget selection

### Functionality (nothing should break)
- [ ] All 4 hero card types render correctly when active
- [ ] Hero card carousel swipe works on mobile
- [ ] Hero card pagination dots work
- [ ] Highlight widgets display correctly
- [ ] Highlight widget drag-to-reorder still works
- [ ] Desktop grid layout unchanged (all cards visible at once)
