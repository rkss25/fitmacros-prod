# fitmacros changelog archive — additional July 10–13, 2026 entries

Archived from the active root `CHANGELOG.md` on 2026-09-07 solely to keep the active changelog within the repository hygiene limit. Historical content is preserved verbatim below.

## 2026-07-13 — Phase 4 performance, ads, and observability finalization

- Bounded client and server template reads to 250 records and added a server-enforced maximum library capacity.
- Removed global all-authenticated-route preloading while preserving contextual and delayed overlay preloads.
- Added live AdSense release configuration and production observability validators.
- Routed remaining Firebase client diagnostics through the shared observability logger.
- Added the Phase 4 checks to `release:validate` and documented deployment requirements.

# 2026-07-12 — Native keyboard event source correction

- Corrected the native keyboard/chrome contract so Capacitor native shells no longer treat visualViewport-only movement as keyboard-open; Android emulator scrolling or viewport movement should not hide TopNav and BottomNav unless Capacitor Keyboard reports an actual keyboard show event.
- Changed the shared native keyboard bridge to attempt the safe `Keyboard.show()` request for any Capacitor native platform after a focused text input receives focus, instead of limiting that request to Android only.
- Blocked AdSlot QA placeholder previews inside Capacitor native shells so native builds remain ad-free while AdSense review/live rollout stays web-only.
- Updated tests, native Phase 3 validation, AdSense validation, Wiki/docs, and this changelog. No Firebase, billing, auth, food logging, scanner/camera business logic, simulator math, onboarding, live AdSense rollout, or public-page ads were changed.

# 2026-07-12 — Native keyboard focus chrome guard fix

- Corrected a native shell regression where Capacitor focused-input state could hide both TopNav and BottomNav before the iOS/Android soft keyboard was actually visible.
- Removed `data-native-input-focused="true"` as a chrome-hide selector from TopNav, BottomNav, and ContentFrame masking while preserving real keyboard-open hiding through `data-virtual-keyboard-open="true"` and `data-native-keyboard-open="true"` plus composer hiding through `data-bottom-composer-open="true"`.
- Updated native Phase 3 validation/docs and the CSS/UI Wiki contract so future native fixes do not reintroduce focus-only nav hiding.
- No AdSense runtime, Firebase, billing, auth, food logging, scanner/camera business logic, simulator math, or onboarding behavior was changed.

# 2026-07-10 — AdSense review-state handoff and post-approval checklist

- Documented the user-confirmed Google AdSense operational state after deployment: `ads.txt` is live, site ownership is verified, site review is requested, Google CMP was selected for the European regulations message, and Auto Ads should remain off.
- Added `docs/updates/adsense-site-review-status.md` so the next development session knows what to wait for and exactly what to do once AdSense marks `fitmacros.app` as Ready; expanded `docs/ads/adsense-phased-implementation.md`, `docs/README.md`, `README.md`, and the admin Billing Wiki AdSense section with the Vercel env requirements, post-approval slot-ID rollout, authenticated-page crawler/demo-account follow-up, and rollback steps.
- Preserved the existing guarded AdSlot implementation, live-off default, manual-placement strategy, premium/ad-free promise, consent gate, native-shell block, public-page ad-free scope, Firebase rules/functions, billing logic, scanner/camera flows, onboarding, simulator, and native project files.
## 2026-07-13 — Emergency Firebase Backend Deploy Helper
- Removed the Functions-local `firebase-tools` dev dependency from `functions/package.json` so deploy-discovery installs do not pull the full Firebase CLI dependency tree.
- Pruned `functions/package-lock.json` to production Functions dependencies only.
- Updated the local native sync helper to install Functions production dependencies with `--omit=dev` for faster, safer Firebase SDK discovery.
- Added `scripts/deploy-firebase-backend.sh` for coordinated Functions, Firestore rules, and Firestore indexes deployment without running the full local native sync.
