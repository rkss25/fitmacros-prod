# fitmacros native Phase 3 UI shell hardening

Updated: 2026-07-12

## Status

Phase 3 native UI shell hardening is implemented as a shared-shell pass. Phase 3C adds the official Capacitor Keyboard plugin as the primary native keyboard integration.

This phase is intentionally limited to native/mobile shell safety:

- Capacitor native sessions now always enable the shared mobile viewport hardening layer, even when a simulator or WebView does not expose normal touch-device hints.
- The root document records Capacitor native state with `data-capacitor-native="true"` and `data-native-platform="ios"`, `android`, or `native`.
- The authenticated top and bottom navs hide through shared CSS while the virtual keyboard is open.
- Capacitor Keyboard plugin is now the primary native keyboard integration for native keyboard show/hide events, iOS resize mode, iPhone accessory-bar visibility, and Android fullscreen resize resilience.
- Native keyboard events publish `data-native-keyboard-open="true"` and still feed the existing `data-virtual-keyboard-open="true"` app-chrome contract.
- Native input focus is tracked with `data-native-input-focused="true"` for diagnostics and focus-state awareness, but it no longer hides app chrome by itself. Top/bottom nav chrome now waits for a Capacitor Keyboard show event or composer-open state before moving away.
- Native visualViewport-only changes are ignored for keyboard chrome hiding. This prevents Android emulator scroll/viewport movement from being misclassified as a keyboard-open state and hiding the top/bottom nav while no keyboard is open.
- The authenticated top and bottom navs also hide while a mobile `BottomComposer` bottom sheet is present.
- Existing safe-area, dynamic viewport, fixed bottom nav, sticky top nav, composer drag/close, panel motion, and overlay scroll-lock ownership remain in shared layout primitives.

No auth, billing, analytics, Firebase rules, simulator math, food logging, or profile data logic changed. The only ads-related adjustment in the follow-up native fix is that dev QA ad placeholders are also blocked inside Capacitor native shells, preserving the no-native-AdSense contract.

## What changed

### Shared native viewport detection

`src/lib/ui/mobileViewport.js` now treats trusted Capacitor native sessions as eligible for mobile viewport hardening. This protects iOS/Android simulator and WebView sessions where `maxTouchPoints` or `(pointer: coarse)` may be incomplete or inconsistent.

### Shared root native shell attributes

`src/lib/hooks/useMobileViewportHardening.js` now owns these root attributes:

```text
data-capacitor-native="true"
data-native-platform="ios" | "android" | "native"
```

These attributes are shared shell state. They are not auth state, business state, or screen-specific state.

### Capacitor Keyboard integration

Phase 3C adds `@capacitor/keyboard` and configures the native plugin in `capacitor.config.json`:

```json
"Keyboard": {
  "resize": "native",
  "style": "DEFAULT",
  "resizeOnFullScreen": true,
  "autoBackdropColor": "dom"
}
```

Keyboard accessory bar is hidden on iPhone through the Capacitor Keyboard API.

`src/lib/native/capacitorKeyboardBridge.js` owns the native plugin calls. It configures iOS resize mode, keeps the keyboard style on the device default, hides the iPhone input accessory bar, enables Android fullscreen resize resilience through Capacitor config, and listens for `keyboardWillShow`, `keyboardDidShow`, `keyboardWillHide`, and `keyboardDidHide`.

The shared viewport hook consumes those native events and publishes:

```text
data-native-keyboard-open="true"
data-virtual-keyboard-open="true"
```

This makes native keyboard visibility the primary source of truth in Capacitor sessions instead of relying on `visualViewport` size changes. In native shells, `visualViewport` deltas by themselves must not set `data-virtual-keyboard-open="true"`; only Capacitor Keyboard events should move app chrome for keyboard state.

### Keyboard, input-focus, and composer chrome hiding

The top and bottom authenticated navs now respond to these shared chrome-hide root states:

```text
data-virtual-keyboard-open="true"
data-native-keyboard-open="true"
data-bottom-composer-open="true"
```

When one of those states is active, the app chrome moves out of the way through shared layout CSS. This protects real native WebView keyboard sessions and mobile bottom composers without adding screen-specific hacks.

The hook may still publish `data-native-input-focused="true"` in Capacitor sessions, but that state is no longer a chrome-hide trigger. The previous focused-input fallback hid the top and bottom navs as soon as a native text field received focus, even when iOS Simulator or Android Emulator did not actually show the software keyboard. A second follow-up also prevents native visualViewport movement from being treated as keyboard-open by itself; this fixes Android emulator scroll/viewport movement hiding both navs while no keyboard exists. The safer native contract is now: focus alone is not enough, and native visualViewport deltas alone are not enough; app chrome hides only when Capacitor Keyboard reports a real keyboard-open state, or when a bottom composer is open.

On Android native, the shared native bridge may request `Keyboard.show()` after a focused text input receives focus. The call is intentionally Android-only: iOS must rely on the WebView input becoming first responder normally, while the bridge still owns iOS resize mode, device-default keyboard style, accessory-bar visibility, and keyboard show/hide listeners. Emulator hardware-keyboard settings can still affect whether the soft keyboard is displayed automatically; real-device testing remains required.

## What was intentionally not changed

- Native Google auth and Firebase JS Auth handoff.
- Browser/PWA Google auth.
- Facebook native auth.
- Email magic-link native return-to-app handling.
- Firebase Functions, Firestore rules, Storage rules, or indexes.
- Billing or premium entitlement logic.
- Live ads, analytics, consent, or cookie behavior. Dev QA ad placeholders are intentionally blocked in Capacitor native shells so native testing does not show web AdSlot placeholders.
- Food logging/template persistence logic.
- Simulator math and guidance engine logic.
- Profile data logic.
- Shared Button/IconButton contract, bounce rules, spinner behavior, toast behavior, skeleton release behavior, More menu backdrop rule, ActionMenu width rule, or chart popover motion.

native input focus is tracked but no longer hides app chrome by itself.

The Blueberries image issue remains deferred. It looks like a separate food icon/image metadata or WebP/native asset display follow-up and should not be mixed into native shell hardening.

## Validation

Phase 3 adds:

```bash
npm run native:phase3:validate
```

This validator runs after Phase 2 and guards:

- native shell hardening remains layered on top of `native:phase2:validate`
- Capacitor native sessions enable mobile viewport hardening
- native root shell attributes remain present
- top/bottom navs hide during keyboard-open sessions
- top/bottom navs do not hide merely because a native input is focused
- native visualViewport-only changes do not hide app chrome without Capacitor Keyboard events
- top/bottom navs hide while mobile BottomComposer is open
- Phase 3 docs remain present
- `@capacitor/keyboard` stays installed and locked
- Capacitor Keyboard config remains present
- the shared native keyboard bridge keeps event listeners, iOS accessory-bar control, and Android `Keyboard.show()` focus handling

Recommended validation sequence for local native work:

```bash
npm run lint
npm run lint:typography
npm run lint:typography:contrast
npm run button:validate
npm run baseline:validate
npm run native:phase01:validate
npm run native:phase2:validate
npm run native:phase3:validate
npm run native:validate
npm run pwa:runtime
npm run pwa:validate
npm run mobile:validate
npm run build
npm run cap:sync
```

## Local native retest checklist

After syncing this phase locally, retest on iOS simulator and Android emulator:

1. Open Today and confirm top/bottom navs sit correctly inside safe areas.
2. Open Quick Log search/input and confirm focus alone does not hide the top or bottom nav. If the software keyboard opens, confirm the app chrome moves away because the real keyboard-open state is active. If the simulator/emulator fails to show the keyboard, confirm the nav remains visible instead of disappearing into an empty state.
3. Open Meals add/edit composer and confirm the mobile bottom sheet covers/hides app chrome without a snap.
4. Open Quick Log add composer and confirm focused fields remain visible while the keyboard is open.
5. Open More menu and confirm its transparent outside-click backdrop rule remains unchanged.
6. Open History/Insights/Simulator and confirm normal screen scrolling still respects the fixed nav space.
7. Sign out/sign in with Google once on iOS and Android to confirm Phase 2 behavior remains intact.

## Deployment / sync requirements

- Firebase Functions deploy: No.
- Firestore rules deploy: No.
- Storage rules deploy: No.
- Firestore indexes deploy: No.
- Frontend Vercel deploy: Optional if publishing this code state to browser/PWA.
- Native iOS sync/rebuild: Yes, because bundled native web assets and shared shell CSS need to be copied into iOS.
- Native Android sync/rebuild: Yes, because bundled native web assets and shared shell CSS need to be copied into Android.


## 2026-08-30 keyboard platform correction

A home native test exposed that the shared focus handler was calling `Keyboard.show()` on both native platforms. Capacitor's programmatic show call is an Android-only operation, so invoking it on iOS could interfere with normal text-entry behavior even though navigation still worked.

The corrected contract is:

- Android: focused text inputs may request `Keyboard.show()` through the shared bridge.
- iOS: focused text inputs rely on normal first-responder behavior and must not call `Keyboard.show()`.
- iOS keyboard resize/style/accessory-bar configuration remains active.
- Both native platforms continue to use Capacitor Keyboard show/hide events as the authoritative chrome-hiding signal.
- Web/PWA behavior is unchanged.

`src/lib/native/capacitorKeyboardBridge.test.js`, `src/components/layout/PwaSafeArea.layout.test.js`, and `native:phase3:validate` guard the platform split so the Android-only call cannot drift back onto iOS.
