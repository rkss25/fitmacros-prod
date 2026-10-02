# Installed iOS PWA viewport root-height corrective

Status: **accepted on real-device runtime evidence**  
Corrective commit: `77c66fcb39bf5aacd3942b50406677e57f6d5fe8`  
Accepted: 2026-10-02

## Incident summary

The fitmacros installed iOS PWA rendered the application surface shorter than the physical standalone display. The visible symptom was a horizontal strip below the application surface. The defect reproduced in both Production/Admin and Modernization Preview, which ruled out a Preview-only screen-layout cause.

Normal mobile browser screenshots did not reproduce the defect. Safari/browser mode filled its usable content viewport correctly. The failure was therefore isolated to the installed/standalone PWA runtime boundary.

The observed standalone strip was approximately one iPhone top safe-area/status-bar height. This was consistent with the application being laid out against a launch-time viewport that was shorter than the physical standalone display while the app still began at the top edge.

## Why earlier attempts failed

Several earlier corrections changed CSS height ownership without resolving the runtime measurement mismatch:

1. Dynamic viewport units and WebKit fill fallbacks made the root more explicit but still trusted the standalone viewport supplied by WebKit.
2. A later simplification used one fixed root with `position: fixed; inset: 0` and removed competing `vh/dvh` owners. This improved architectural clarity but still anchored the app to the shortened standalone viewport.
3. Preview-specific height ownership was intentionally removed because the defect also reproduced in Production and should not be masked inside Preview.
4. Bottom Nav offsets, content padding, Today spacing, and safe-area compensation were not the root cause and were correctly left out of the final correction.

Repository history contained an earlier viewport-hardening implementation for the same iOS standalone behavior. That implementation had documented that launch-time `window.innerHeight` could be shorter than the actual standalone display. The older runtime hook was later removed while parts of its standalone safe-area CSS contract remained, leaving the current architecture without an equivalent root runtime owner.

## Final root cause

The reproduced failure was an **installed-iOS-PWA root viewport-height mismatch**, not a screen-layout defect.

Conceptually:

```text
physical standalone display
└── WebKit reports a shorter launch-time layout viewport
    └── fixed application root anchors to that shorter viewport
        └── Production/Preview surface ends early
            └── underlying document/window surface becomes visible
```

The normal browser path did not need correction.

## Accepted architecture

The fix is intentionally split between a shared runtime owner and the global HTML/root contract.

### Shared runtime owner

`src/runtime/viewport/GlobalViewportRuntime.web.tsx` is mounted from `src/app/_layout.tsx` **above** the Production-versus-Modernization-Preview split.

It activates only when both conditions are true:

- the device is iOS/iPadOS;
- the app is running in installed/standalone display mode.

The generic `GlobalViewportRuntime.tsx` is a no-op so native Expo rendering remains untouched.

### Height resolution

Installed iOS standalone mode resolves the app height from the largest reliable current signal among:

- `window.innerHeight`;
- visual viewport extent;
- `document.documentElement.clientHeight`;
- orientation-aware `window.screen.height`.

The runtime publishes the result through the existing `--app-height` CSS variable.

It refreshes during initial launch settling and on resize, orientation change, page-show, focus/resume, visibility restoration, and visual-viewport resize/scroll.

### Root consumption

`src/app/+html.tsx` keeps the normal fixed-root contract for regular browser rendering.

Only while `data-ios-standalone-viewport='true'` is active does html/body/#root consume the resolved pixel `--app-height`. In that mode the root becomes document-anchored rather than remaining bound to the shortened fixed viewport, while preserving a containing block for fixed descendants.

This keeps the corrective at the true global owner and avoids compensating individual screens.

## Real-device acceptance evidence

Post-deployment screenshots supplied on 2026-10-02 show:

- Production in the installed iOS PWA filling the display to the bottom;
- Modernization Preview in the installed iOS PWA filling the display to the bottom;
- the previous exposed bottom strip absent in both paths;
- the existing Production and Preview navigation geometry preserved;
- no need for a Preview-only or Bottom-Nav-only offset.

Immediately preceding browser screenshots showed the normal mobile browser path already filling its own usable viewport, supporting the decision to scope the correction to installed iOS standalone mode.

This closes the reproduced viewport blocker.

## Cross-platform boundary

The implementation was designed not to change normal browser or Android/non-iOS standalone layout ownership.

What is accepted:

- iOS installed-PWA reproduced defect: runtime accepted;
- normal mobile browser path used for comparison: visually confirmed healthy before the corrective;
- source isolation for Android/non-iOS paths: guarded.

What is **not** implied:

- no separate Android installed-PWA real-device run was performed as part of this incident closeout;
- native iOS/Android Expo runtime validation remains outside this web/PWA corrective.

## Regression rules

Future viewport work must preserve these rules:

- Keep viewport ownership global; do not repair this class of issue inside Modernization Preview or a feature screen.
- Do not change the approved Preview Bottom Nav gap, Today padding, Quick Log clearance, or screen content to compensate for standalone viewport height.
- Do not restore generic `100vh`/`100dvh` root ownership as a substitute for the scoped standalone runtime.
- Do not remove the standalone-mode guard or broaden the physical-screen-height fallback to normal browser mode without new runtime evidence.
- Keep source validation and runtime acceptance separate.
- Retain `GlobalViewportInstrumentation` unless there is a separately approved reason to remove it. It is useful for distinguishing the first shortened layer after browser/OS updates.
- If this symptom returns, capture browser mode and installed-PWA mode before changing layout code.

## Related files

- `src/app/+html.tsx`
- `src/app/_layout.tsx`
- `src/runtime/viewport/GlobalViewportRuntime.tsx`
- `src/runtime/viewport/GlobalViewportRuntime.web.tsx`
- `src/runtime/viewport/GlobalViewportRuntime.contract.test.js`
- `src/runtime/viewport/GlobalViewportInstrumentation.tsx`
- `src/runtime/viewport/GlobalViewportInstrumentation.web.tsx`
- `src/components/layout/PwaSafeArea.layout.test.js`
- `docs/architecture/global-viewport-diagnostics.md`

## Historical note

The 2026-10-01 changelog and architecture entries record several earlier viewport corrections that appeared plausible at source level but did not pass the later installed-PWA runtime review. They are intentionally preserved as history rather than rewritten. This document is the authoritative closeout for the reproduced issue.
