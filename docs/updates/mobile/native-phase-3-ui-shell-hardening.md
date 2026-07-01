# fitmacros native Phase 3 UI shell hardening

Updated: 2026-07-01

## Status

Phase 3 native UI shell hardening is implemented as a shared-shell pass. Phase 3C adds the official Capacitor Keyboard plugin as the primary native keyboard integration.

This phase is intentionally limited to native/mobile shell safety:

- Capacitor native sessions now always enable the shared mobile viewport hardening layer, even when a simulator or WebView does not expose normal touch-device hints.
- The root document records Capacitor native state with `data-capacitor-native="true"` and `data-native-platform="ios"`, `android`, or `native`.
- The authenticated top and bottom navs hide through shared CSS while the virtual keyboard is open.
- Capacitor Keyboard plugin is now the primary native keyboard integration for native keyboard show/hide events, iOS resize mode, iPhone accessory-bar visibility, and Android fullscreen resize resilience.
- Native keyboard events publish `data-native-keyboard-open="true"` and still feed the existing `data-virtual-keyboard-open="true"` app-chrome contract.
- Native focused-input sessions also use a shared `data-native-input-focused="true"` fallback so simulator/hardware-keyboard cases still move app chrome away even when the visual viewport does not resize or the emulator chooses not to show the soft keyboard.
- The authenticated top and bottom navs also hide while a mobile `BottomComposer` bottom sheet is present.
- Existing safe-area, dynamic viewport, fixed bottom nav, sticky top nav, composer drag/close, panel motion, and overlay scroll-lock ownership remain in shared layout primitives.

No auth, billing, ads, analytics, Firebase rules, simulator math, food logging, or profile data logic changed.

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

This makes native keyboard visibility the primary source of truth in Capacitor sessions instead of relying only on `visualViewport` size changes.

### Keyboard, input-focus, and composer chrome hiding

The top and bottom authenticated navs now respond to shared root state:

```text
data-virtual-keyboard-open="true"
data-native-keyboard-open="true"
data-native-input-focused="true"
data-bottom-composer-open="true"
```

When any of these are active, the app chrome moves out of the way through shared layout CSS. This protects native WebView keyboard sessions, simulator/hardware-keyboard focused-input sessions, and mobile bottom composers without adding screen-specific hacks.

The native focused-input fallback is intentionally scoped to Capacitor native sessions and is now a backup layer, not the primary keyboard integration. It exists because iOS Simulator and Android Emulator can keep a hardware keyboard connected, show only a keyboard accessory/toolbar, or use a floating keyboard without shrinking `visualViewport`. In those cases, relying only on viewport resize can leave the bottom nav underneath the native keyboard/accessory UI.

On Android, the shared native bridge may request `Keyboard.show()` after a focused text input receives focus. This uses the official Capacitor Keyboard API, not a screen-specific Quick Log workaround. Emulator hardware-keyboard settings can still affect whether the soft keyboard is displayed automatically; real-device testing remains required.

## What was intentionally not changed

- Native Google auth and Firebase JS Auth handoff.
- Browser/PWA Google auth.
- Facebook native auth.
- Email magic-link native return-to-app handling.
- Firebase Functions, Firestore rules, Storage rules, or indexes.
- Billing or premium entitlement logic.
- Ads, analytics, consent, or cookie behavior.
- Food logging/template persistence logic.
- Simulator math and guidance engine logic.
- Profile data logic.
- Shared Button/IconButton contract, bounce rules, spinner behavior, toast behavior, skeleton release behavior, More menu backdrop rule, ActionMenu width rule, or chart popover motion.

The native focused-input fallback for simulator/hardware-keyboard sessions is included in this phase.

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
- top/bottom navs hide during native focused-input fallback sessions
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
2. Open Quick Log search/input and confirm the keyboard or native input accessory does not leave the bottom nav floating above it. On iOS, confirm the app no longer leaves the full fitmacros bottom nav behind the input accessory bar. On Android, confirm a focused input either opens the soft keyboard or moves app chrome away while the emulator hardware keyboard is active.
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
