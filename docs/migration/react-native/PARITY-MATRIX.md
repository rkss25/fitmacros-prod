## 2026-09-14 Phase 2M source-preparation status

| Area | Source status | Phase 2M runtime/release evidence |
| --- | --- | --- |
| Native first-release product source | **IMPLEMENTATION COMPLETE FOR CURRENT APPROVED SCOPE** | device/runtime validation remains open |
| Native public/not-found flows | **DURABLE PRODUCT COPY** | route/device smoke remains open |
| Native release config fail-closed policy | **SOURCE GUARDED** | production provider/store validation remains open |
| Accessibility | source labels/touch primitives present in touched scope | VoiceOver/TalkBack/dynamic type/reduced-motion evidence open |
| Distribution | EAS/CNG source configuration present | EAS dev/preview, TestFlight and Play internal evidence open |
| Phase 2M | **SOURCE PREPARATION COMPLETE** | **OPEN — not passed** |

## 2026-09-14 Increment 2 first-release native parity additions

| Area | Web/current contract | Native Increment 2 | Status | Remaining evidence |
| --- | --- | --- | --- | --- |
| Profile avatar/photo | preset avatar, custom bounded photo, remove/update profile `photoURL` | native picker/camera + image preparation + same profile store/document contract | **SOURCE PARITY IMPLEMENTED** | clean CNG + device permission/photo QA |
| Profile-photo quota | server authority with browser convenience cache | direct authenticated Functions authority; no browser cache clone | **SOURCE PARITY IMPLEMENTED** | full Functions/deployed-device proof |
| Account deletion | status, grace/immediate request, restore | native status/request/restore + protected restore guard | **SOURCE PARITY IMPLEMENTED** | deployed Functions + device lifecycle QA |
| More/settings | account/support/legal utility navigation | navigation-owned native More surface; no PWA install prompt and no `/more` route | **SOURCE PARITY IMPLEMENTED** | device navigation/accessibility QA |
| Brain memory | persisted web Brain-memory consumer exists where used | no current native Today/Insights/runtime consumer | **AUDITED — NOT ACTIVATED** | revisit only if a real native consumer requires durable memory |
| Session warmup | browser lifecycle/recovery helper | native AuthSession/NativeProductRuntime own startup instead | **AUDITED — NOT COPIED** | native lifecycle QA |
| Admin/Wiki | full web operational/knowledge surfaces | opens fitmacros.app | **INTENTIONAL PLATFORM SPECIALIZATION** | no native console required for first release |

# fitmacros React Native migration parity matrix

## 2026-09-14 Phase 2L Increment 1 parity note

| Area | Web/PWA | Native | Current status |
| --- | --- | --- | --- |
| Offline shell/data model | PWA service worker + web Firebase behavior | RNFirebase/native Firestore local persistence; no service-worker reuse | Source architecture aligned; device network-loss/recovery deferred |
| Server-owned Function mutations | Browser authenticated/backend contracts | Authenticated native HTTPS Function contracts; network required; no durable offline queue | Source policy explicit; device retry/error behavior deferred |
| Consent semantics | Shared consent runtime + web persistence/profile sync | Same shared runtime + AsyncStorage/profile persistence through `useConsentPreferences.native` | Stale service metadata corrected; no duplicate state owner |
| Background/health/watch capabilities | not part of current first-release web contract | intentionally absent | Correct per Phase 2L; future product capability only |
| Secondary Firebase repositories | full web/reference owners | seven explicit pending native seams | Deferred to consumer-level native parity Increment 2 |

## 2026-09-13 Phase 2K — native AdMob source implementation complete

Phase 2K is implemented at source/code level with status `source_implementation_complete_runtime_validation_deferred` and checkpoint `native_admob_source_complete`. Native iOS/Android now use AdMob through the shared ads policy; Web/PWA remains AdSense-owned. Real native placements are integrated into Today, History, Insights, Quick Log and Meals and remain suppressed until Marketing/Personalization consent is enabled and the Premium ad-free gate resolves false. Google UMP runs before provider initialization; iOS ATT is contextual rather than requested at startup. Live inventory fails closed unless explicit live App IDs/unit IDs are configured; otherwise Google test IDs are used.

Phase 2K itself changes no Firebase backend resource. The Phase 2J Functions deployment remains pending. Root lock/dependency reconciliation, native builds/device UMP/ATT/ad QA and store privacy verification remain deferred. See `PHASE-2K-NATIVE-ADMOB.md` and `evidence/phase2k/native-admob.json`.


## 2026-09-13 Phase 2J — native analytics, crashes, notifications and consent source implementation complete

Phase 2J is implemented at source/code level with status `source_implementation_complete_runtime_validation_deferred` and checkpoint `native_observability_notifications_consent_source_complete`. Shared analytics events feed RNFirebase Analytics under the existing consent runtime; Crashlytics owns native diagnostics without becoming a second analytics stream. Native consent uses AsyncStorage plus the existing Firestore preference contract. Expo Notifications implements contextual opt-in local reminders and authenticated transactional account alerts with server-owned token storage/cleanup. No startup permission prompt is introduced.

The Functions source now owns native notification preferences, token registration/unregistration, Expo push delivery and account-deletion token cleanup, so a later tested Firebase Functions deployment is required. Root dependency/lock reconciliation, native builds/device delivery proof and store privacy disclosure verification remain deferred. See `PHASE-2J-NATIVE-OBSERVABILITY-NOTIFICATIONS-CONSENT.md` and `evidence/phase2j/native-observability-notifications-consent.json`.


## 2026-09-13 Phase 2G native chart integration

Phase 2G was resumed after the already-implemented Phase 2H/2I checkpoints. Source parity now includes actual native Today/Insights/Projection chart rendering rather than a deferred native renderer.

| Area | Web/PWA owner | Native owner after Phase 2G | Source status | Runtime/device evidence |
| --- | --- | --- | --- | --- |
| Chart calculations/view models | existing Brain/Insights/Projection owners | same shared owners | preserved/shared | numerical runtime parity proof pending |
| Chart presentation contract | shared `chartPresentationModel` / scale helpers | same shared contract | implemented | source parity established |
| Renderer | Recharts | `react-native-svg` | implemented | device performance proof pending |
| Today progress | existing web hero/chart presentation | native SVG calorie/protein/carbs/fat progress rings | implemented | visual/device QA pending |
| Insights calorie trend | Recharts | native SVG line + target | implemented | device QA pending |
| Insights macro trend | Recharts | native SVG macro + target lines | implemented | device QA pending |
| Insights macro split | Recharts stacked area | native SVG stacked area | implemented | device QA pending |
| Insights adherence/consistency/weight analysis | Recharts | native SVG semantic line charts | implemented | device QA pending |
| Projection | Recharts | native SVG baseline/sustainable/adaptive + target | implemented | device QA pending |
| Point inspection | web tooltip/pointer behavior | Gesture Handler tap/pan + native tooltip/crosshair | implemented | touch/frame-time QA pending |
| Accessibility | web summaries/semantics | adjustable point navigation + progressbar semantics + textual card summaries | implemented | VoiceOver/TalkBack QA pending |
| Core charts in WebView | none | none | prohibited/absent | source guard pass |

## 2026-09-13 Phase 2I native billing integration

Phase 2I was implemented by explicit sequencing while Phase 2G was pending; Phase 2G was subsequently resumed and is recorded in the newer section above. Source parity now includes real RevenueCat React Native purchase/restore behavior rather than a reserved native billing boundary.

| Area | Web/PWA owner | Native owner after Phase 2I | Source status | Runtime/store evidence |
| --- | --- | --- | --- | --- |
| Checkout provider | Paddle web billing service | `react-native-purchases` / RevenueCat | implemented | pending |
| RevenueCat identity | not applicable to Paddle web | signed-in Firebase UID as RevenueCat App User ID | implemented | pending dashboard/device proof |
| Offering/catalog | Paddle web price IDs | `default` offering + exact monthly/annual package/product contract | implemented/fail-closed | store dashboard proof pending |
| Premium purchase | Paddle checkout | native `purchasePackage` from Premium screen | implemented | sandbox/internal-track proof pending |
| Restore purchases | Paddle portal/account model | RevenueCat `restorePurchases` | implemented | real store-account proof pending |
| Durable Premium authority | `users/{uid}/entitlements/premium` | same Firestore entitlement contract | preserved | webhook E2E pending |
| Purchase success entitlement write | backend/webhook | no client direct write; refresh existing billing snapshot only | prohibited/absent | source guard pass |
| Test Store | web not applicable | allowed only outside production when configured | implemented | runtime proof pending |
| Production native SDK config | web Paddle env | platform-specific RevenueCat public SDK key required; no Test Store fallback | implemented | real keys pending |
| Android purchase-resume config | web not applicable | Expo CNG plugin sets generated MainActivity `singleTop` | implemented | clean prebuild/device proof pending |
| Paddle inside native | web-owned | none | prohibited/absent | source guard pass |

## 2026-09-13 Phase 2H native camera/scanner integration

Phase 2H was implemented by explicit sequencing while Phase 2G was pending; Phase 2G was subsequently resumed and is recorded in the newer section above. Source parity now covers real native assisted entry rather than browser camera mechanisms reused on mobile.

| Area | Web/PWA owner | Native owner after Phase 2H | Source status | Runtime/device evidence |
| --- | --- | --- | --- | --- |
| Camera provider | browser media camera adapter | `expo-camera` / `CameraView` | implemented | pending |
| Barcode decoding | browser camera/file + ZXing | Expo Camera native barcode recognition | implemented | pending |
| Meal-photo capture | browser file/media capture | Expo Camera still-photo capture | implemented | pending |
| Photo preparation | browser image utility | Expo ImageManipulator contextual API | implemented | pending |
| Permission lifecycle | browser media permission state | Expo Camera permission hook + AppState foreground refresh + Settings recovery | implemented | pending |
| Torch / zoom / camera-facing | browser capability adapter | native CameraView controls | implemented | pending |
| Duplicate/cancel safety | existing web scanner processing | native duplicate guard + request-generation cancellation | implemented | pending |
| Scanner result mapping | shared scanner result mapping | same shared mapping | implemented | source parity established; provider-output QA pending |
| Provider/quota contracts | Firebase Functions/backend-owned | same authenticated Firebase Functions/backend-owned | implemented | deployment + device QA pending |
| Food-image persistence | existing shared food-image contract/backend | native food-image repository uses same schema/server storage contract | implemented | deployment + device QA pending |
| Quick Log assisted entry | web Barcode/Meal Scanner composers | native Barcode/Meal Scanner composers -> editable Quick Log form | implemented | pending |
| Meals assisted entry | web Barcode/Meal Scanner composers | native Barcode/Meal Scanner composers -> editable meal/template form | implemented | pending |
| WebView/DOM camera on native | n/a | none | prohibited/absent | source guard pass |
## 2026-09-13 Phase 2F native interaction integration

Phase 2F adds native interaction quality to the real native product routes introduced by the accepted corrective checkpoint. Source parity now includes a shared native press-feedback owner, deliberate selection/outcome haptics, cancellation-safe composer motion and system reduced-motion behavior. These are source/code-audit claims only; device feel/performance/accessibility remain pending.

| Area | Web/PWA owner | Native owner after Phase 2F | Source status | Runtime/device evidence |
| --- | --- | --- | --- | --- |
| Generic control press feedback | existing web Button/Icon/tap-feedback contracts | `Pressable.native.tsx` + `Button.tsx` + centralized press-motion profiles | implemented | pending |
| Haptics | no-op platform adapter | `expo-haptics` behind `hapticsService.native.ts` | implemented | pending |
| Tab/selection feedback | browser navigation/selection behavior | native Tabs/Select/DateTime selection haptics | implemented | pending |
| Async success feedback | existing web toast/action feedback | native success haptics after successful log/delete/save/submit operations, existing visual state preserved | implemented | pending |
| Composer panel motion | web `BottomComposer` CSS/browser shell | native Reanimated transform/opacity + handle-only cancellation-safe Gesture Handler pan | implemented | pending |
| Reduced motion | existing web reduced-motion CSS/runtime contracts | Reanimated system reduced-motion config + per-animation system semantics | implemented | pending |
| Reorder/carousel/swipe product gestures | feature-dependent web behavior where present | no new native product gesture invented in Phase 2F; future native gesture owners must follow the interruptible/cancellation-safe contract | not applicable/currently absent | future feature evidence |

## Phase 2A–2E corrective native product integration parity — 2026-09-12

The earlier Phase 2C–2E source rows proved native infrastructure but not enough real product consumption. This corrective checkpoint records the integrated state:

- Onboarding / Profile — **real native React Native forms now active**, using shared domain/profile/target contracts plus `FormScrollView` and `DateTimeField`; native runtime/device QA remains pending.
- Today — **real native Today surface active**, using shared Dashboard view-model/state and `VirtualizedLogList` with actual daily-log entries.
- History — **real native grouped History active**, using one `VirtualizedHistoryList`/SectionList, real history reads/deletes, and native adjustment `ComposerShell`.
- Quick Log — **real native quick-log flow active**, using the shared daily-log mutation owner plus native list/composer presentation.
- Meals/templates — **real native saved-meal surface active**, including create/edit/delete/log/auto-log controls through shared stores/server contracts and native composer/date-time primitives.
- Insights — **native summaries and six native chart meanings are active through the shared highlight/trend view models and Phase 2G SVG renderer**; real-device chart QA remains pending.
- Projection Simulator — **native surface plus Phase 2G projection chart are active through the existing shared projection controller/Brain and shared chart contract**; no formula duplication.
- Premium / Notifications / Feedback / Install — **native route surfaces active**; later provider-specific RevenueCat/push/analytics work remains in its controlling master-plan phases.
- Admin / Wiki — **explicit native web-focused utility handoff**, consistent with the master-plan allowance for these low-frequency operational tools.
- Core native data — **active RNFirebase/server adapters for the feature set above**; later specialized image/scanner/admin-native repositories remain intentionally phase-gated.
- Core native protected routes using `AuthenticatedFeatureRouteScreen` — **none**.
- Browser Firebase JS / DOM / Capacitor / WebView leakage into corrective native owners — **source guard passes**.
- Firebase backend transport needed by these native flows — **source corrected; deployment still pending and must not be treated as live until deployed**.

The actual device/runtime parity gate remains open until dependency reconciliation, native builds and real-device QA are performed.

## Phase 2E native list/scroll source parity — 2026-09-12

- One primary vertical scroll owner for current protected native feature surfaces — **implemented through shared `VirtualizedScreenList`; direct screen `ScrollView` ownership removed from the compile surface**.
- Native food/log virtualization owner — **implemented through `VirtualizedLogList` → FlatList**.
- Native grouped History virtualization owner — **implemented through `VirtualizedHistoryList` → one SectionList**.
- Native History sticky day/group headers — **implemented at the SectionList boundary; real-content device QA pending**.
- Nested independently scrolling History day-entry lists — **explicitly rejected by the Phase 2E source contract**.
- Central render profiles for screen/feed/dense/history workloads — **implemented as conservative defaults; device tuning pending**.
- Fixed-row `getItemLayout` optimization — **available only as explicit opt-in for genuinely fixed-height rows; no guessed row height is forced**.
- FlashList — **not adopted; requires material benefit proven by profiling before consideration**.
- Phase 2C tab list-state retention — **preserved (`lazy`, `freezeOnBlur`, no pop-to-top on blur); runtime scroll-position proof pending**.
- Phase 2D composer/form scrolling — **unchanged; remains scoped to keyboard-aware overlay/form ownership rather than a second screen-level list owner**.
- Real iPhone / lower-mid Android performance profiling — **pending by explicit validation deferral**.

Phase 2E is source-complete for current sequencing, but formal runtime/performance acceptance remains open.

## Phase 2D native interaction source parity — 2026-09-12

- Native Gesture Handler + Keyboard Controller application boundary — **implemented in source behind `.native` resolution**.
- Native `Input` keyboard/input-mode/return-key/autofill intent mapping — **implemented; caller overrides preserved**.
- Native login email entry using shared keyboard-aware form owner and email intent — **implemented as the current real native form integration**.
- Keyboard-aware form and composer scrolling — **implemented in source; lower-field/keyboard device QA pending**.
- Shared `ComposerContent` / platform `ComposerShell` architecture — **preserved rather than duplicating individual feature composer business logic**.
- Native sheet drag-vs-scroll ownership — **handle-only Gesture Handler recognizer; composer content remains the vertical scroll owner**.
- Native sheet movement — **Reanimated shared-value/UI-runtime driven; no per-frame React state**.
- Native non-gesture dismissal — **explicit Close/backdrop/system-request path retained for accessibility**.
- Native date/time control — **implemented through Expo UI; semantic browser date/time control remains web-owned**.
- Web/PWA legacy `BottomComposer` viewport logic — **unchanged and remains web-only; not copied into native**.
- Phase 2E list virtualization/performance architecture — **implemented in the later Phase 2E source checkpoint above; runtime profiling remains pending**.

Phase 2D runtime/device acceptance remains deferred by explicit user instruction and is not represented as a pass.

## Phase 2C native shell/navigation source parity — 2026-09-12

- Protected native Stack-over-Tabs Expo Router topology — **implemented in source**.
- Today / History / Quick Log / Insights / Meals primary tab URLs — **preserved exactly** through invisible `(tabs)` grouping.
- Profile / Premium / Notifications / Projection / Feedback / Install / Admin / Wiki — **kept as secondary protected stack routes**.
- Primary-tab visited state retention/back history configuration — **implemented in source; real feature scroll restoration device QA pending**.
- iOS native-stack gesture ownership / Android native back path — **implemented through Expo Router native stack; real-device verification pending**.
- Safe-area and status-bar theme ownership — **implemented in native navigation layer; visual device QA pending**.
- Protected deep-link/auth/onboarding return intent — **implemented through native auth boundary using canonical route-intent validation**.
- Ordinary Universal/App Link routing — **still Expo Router-owned; no competing Phase 2C link subscription added**.
- Web authenticated shell/navigation — **unchanged**.
- Retired React-state `activeTab` bridge — **remains absent**.

At the Phase 2C checkpoint, Phase 2D had not started; that sequencing statement is superseded by the Phase 2D source checkpoint recorded above. Phase 2C formal runtime validation remains deferred by explicit user instruction.


## Phase 2B native auth/links source parity — 2026-09-12

- RNFirebase app/auth/firestore native runtime dependencies and adapters — **implemented in source**.
- Native Google ID-token → Firebase credential exchange — **implemented in source; Android dev availability fail-closed until real signing SHA-1/OAuth registration exists**.
- Sign in with Apple → Firebase credential exchange — **implemented in source; console/signing verification pending**.
- Native auth observer/session restore/sign-out — **implemented**.
- Native profile bootstrap for onboarding/protected resolution — **implemented**.
- Native email magic-link request/pending state/completion — **implemented in source; Function deployment/device verification pending**.
- iOS associated-domain / Android App-Link Expo configuration — **implemented in source**.
- AASA / Android association-file generator — **implemented; real signing-derived deployment inputs pending**.
- Existing Firebase UID/account model — **preserved by design; real-device verification pending**.
- Preview/production Firebase native registrations — **pending and not substituted with development config**.
- Real-device auth lifecycle QA — **pending external evidence**.

Phase 2C source implementation is now present; runtime/native validation remains deferred and the phase is not formally closed.


## Phase 2B CNG Firebase-config correction — 2026-09-11

- Development Firebase client registration/config remains present for `app.fitmacros.app.dev` on iOS and Android.
- The first isolated development prebuild failed because the validator temporary copy omitted `config/firebase/`; the validator copy set is corrected.
- No separate Android identity defect is inferred from the aborted run. Focused development prebuild evidence is pending rerun.
- Native provider/session/link behavior remains unimplemented and therefore open.

## Phase 2B native auth/links parity — 2026-09-11

- Development Firebase Android client `app.fitmacros.app.dev` in `fitmacros-219b1` — **registered/configured in source**.
- Development Firebase iOS client `app.fitmacros.app.dev` in `fitmacros-219b1` — **registered/configured in source**.
- Development-only Expo config wiring for both native Firebase client files — **configured**.
- Preview/production Firebase native client files — **not yet configured; development files are not reused**.
- RNFirebase native auth runtime — **pending**.
- Native Google / Apple provider flows — **pending**.
- Native email-link + Universal Links / Android App Links — **pending**.
- Real-device native authentication QA — **pending**.

Formal Phase 2A EAS/native build-and-launch evidence remains deferred and is not represented as passed by this Phase 2B source checkpoint.

## Phase 2A validation correction parity — 2026-09-11

- Expo dev runtime ownership (`expo start --web`) — **PASS in StackBlitz**.
- Phase 2A identity/source validation — **PASS in StackBlitz**.
- Development/preview/production resolved variant validation — **PASS in StackBlitz**.
- Strict TypeScript aggregate gate — **baseline FAIL (10 errors / 8 files); deterministic owners corrected in source; post-fix rerun pending**.
- Expo SDK 57 patch compatibility — **baseline FAIL (`expo` 57.0.19 and `expo-router` 57.0.18); declarations/lock aligned to `~57.0.21` / `~57.0.20`; dependency-backed Doctor/install check pending**.
- `.expo` ignore/tracking — **`.gitignore` rule present; Git tracking state unknown from source ZIP; Git-backed check pending**.
- Development clean CNG generation after Phase 2A config — **PASS in StackBlitz**, resolving `app.fitmacros.app.dev`.
- Expo production web export — **PASS in StackBlitz**, 100 static routes.
- EAS project linkage / iOS credentials / Android credentials — **not verified**.
- iOS development build + launch — **not done**.
- Android development build + launch — **not done**.

Phase 2A remains open. This correction does not introduce Phase 2B authentication/link work or any Phase 2C+ native polish.

## Phase 2A native identity/build parity — 2026-09-10

- Production native identity: `app.fitmacros.app` on iOS and Android — **configured**.
- Development identity: `app.fitmacros.app.dev`, `fitmacros-dev` — **configured**.
- Preview/internal identity: `app.fitmacros.app.preview`, `fitmacros-preview` — **configured**.
- Development/preview/production EAS build profiles with remote signing credentials — **configured**.
- `runtimeVersion` policy: `appVersion`; update channels: `development`, `preview`, `production` — **configured before EAS Update activation**.
- iOS Simulator build profiles — **configured**.
- Clean CNG generation after Phase 2A config change — **pending fresh dependency-capable evidence**.
- Real iOS development build + launch — **pending external native/EAS evidence**.
- Real Android development build + launch — **pending external native/EAS evidence**.
- EAS project/account credential state — **pending external account evidence**; no secrets are stored in the repository.

The current Expo-forward web checkpoint is accepted for migration sequencing. Phase 2A does not claim later native feature/provider parity; those remain Phase 2B onward.

## Current corrective supersession — 2026-09-10

Forward routing/runtime/build ownership is now Expo-only. Protected web route entries are direct Expo Router owners under the Expo authenticated shell; the former `AuthenticatedShell`/`AppShell` bridge is retired. Public SEO metadata is owned by `src/web/seo/routeManifest.js` and Expo static output; rollback is the external frozen legacy repository, not files retained in the forward tree.

Parity remains **open** for protected presentation: existing web feature bodies are still largely DOM/CSS and native routes are not yet full RN feature-parity screens. Rows below that describe the old bridge are historical checkpoint evidence and must not be read as current forward ownership.


## 2026-09-10 protected navigation responsiveness parity checkpoint

- Initial authenticated startup: one real protected bootstrap loader remains allowed before the current user session has completed its first app bootstrap.
- Normal protected navigation: after that first bootstrap, sibling route changes must keep the authenticated shell/chrome mounted and must not replace the app with a full-screen loader.
- Cold screen readiness: an existing screen skeleton is permitted only while that route's first lazy module/data state is genuinely unresolved; there is no artificial minimum display time.
- Bottom navigation: the fixed pill and safe content clearance remain; the former scroll-content fade/mask and nav scrim are intentionally removed by user request.
- Remaining parity debt: shared authenticated overlay/menu geometry is not corrected in this package and remains the next Phase 1 corrective checkpoint.

## 2026-09-10 corrective auth/navigation parity checkpoint

- `/login`: explicit provider handoff preserves the existing login surface; no extra auth-boundary full-screen spinner is inserted before protected startup/bootstrap.
- Primary protected navigation: BottomNav and TopNav navigate through `ExpoProtectedNavigationProvider.web.tsx`; Expo Router is the sole canonical route authority.
- More/settings and secondary protected actions: Profile/Premium/Admin/Wiki/Notifications and authenticated More-context destinations use the same Expo navigation provider; no legacy route fallback remains in the forward runtime.
- Authenticated shell: `AuthenticatedSessionRuntime.web.tsx` + `AuthenticatedWebShell.web.tsx` remain mounted around direct Expo route content; there is no `AppShell`/`activeTab` routing layer.
- Remaining parity debt: protected web feature bodies are still largely existing DOM/CSS `.web` implementations; full shared RN/RNW feature ownership remains Phase 1 corrective work and is not deferred to Phase 2.

Status: **Expo production active; forward runtime retirement complete; Phase 1 parity/native hard-exit still open.** Historical rows below retain checkpoint provenance but do not redefine current ownership.


**2026-09-09 runtime correction:** the restored Expo production build exported successfully, but live browser rendering remained blank in both normal and Incognito sessions despite meaningful static HTML. Public/static implementation parity therefore remains source/build-verified but live-runtime evidence is **not verified**. `src/app/+html.tsx` now restores Expo Router `ScrollViewStyleReset`; redeploy/browser verification is required before any live route row can advance.

## Phase 1M controlling parity ledger — 2026-09-08

The machine-readable source is `evidence/phase1m/parity-ledger.json`. Every current static/article route and every production integration contract is explicitly classified. `verified` means migration implementation parity is accepted from prior phase code review/evidence; it does **not** mean the production-like preview/live cutover checks have already run. `out_of_phase1_approved` means the controlling master plan explicitly leaves that native product capability to Phase 2.

### Routes

| Route | Role | Web implementation | Cutover evidence | Native Phase 1 disposition |
| --- | --- | --- | --- | --- |
| `/` | public-canonical | verified | pending_production_like_preview | out_of_phase1_approved |
| `/features` | public-canonical | verified | pending_production_like_preview | out_of_phase1_approved |
| `/pricing` | public-canonical | verified | pending_production_like_preview | out_of_phase1_approved |
| `/about` | public-canonical | verified | pending_production_like_preview | out_of_phase1_approved |
| `/methodology` | public-canonical | verified | pending_production_like_preview | out_of_phase1_approved |
| `/contact` | public-canonical | verified | pending_production_like_preview | out_of_phase1_approved |
| `/support` | public-canonical | verified | pending_production_like_preview | out_of_phase1_approved |
| `/articles` | public-canonical | verified | pending_production_like_preview | out_of_phase1_approved |
| `/roadmap` | public-canonical | verified | pending_production_like_preview | out_of_phase1_approved |
| `/careers` | public-canonical | verified | pending_production_like_preview | out_of_phase1_approved |
| `/terms` | public-canonical | verified | pending_production_like_preview | out_of_phase1_approved |
| `/privacy` | public-canonical | verified | pending_production_like_preview | out_of_phase1_approved |
| `/cookies` | public-canonical | verified | pending_production_like_preview | out_of_phase1_approved |
| `/faq` | public-utility | verified | pending_production_like_preview | out_of_phase1_approved |
| `/troubleshooting` | public-utility | verified | pending_production_like_preview | out_of_phase1_approved |
| `/status` | public-utility | verified | pending_production_like_preview | out_of_phase1_approved |
| `/delete-account` | public-utility | verified | pending_production_like_preview | out_of_phase1_approved |
| `/login` | auth | verified | pending_production_like_preview | out_of_phase1_approved |
| `/onboarding` | onboarding | verified | pending_production_like_preview | out_of_phase1_approved |
| `/today` | protected-canonical | verified | pending_production_like_preview | out_of_phase1_approved |
| `/history` | protected-canonical | verified | pending_production_like_preview | out_of_phase1_approved |
| `/quick-log` | protected-canonical | verified | pending_production_like_preview | out_of_phase1_approved |
| `/insights` | protected-canonical | verified | pending_production_like_preview | out_of_phase1_approved |
| `/profile` | protected-canonical | verified | pending_production_like_preview | out_of_phase1_approved |
| `/premium` | protected-canonical | verified | pending_production_like_preview | out_of_phase1_approved |
| `/notifications` | protected-canonical | verified | pending_production_like_preview | out_of_phase1_approved |
| `/projection-simulator` | protected-canonical | verified | pending_production_like_preview | out_of_phase1_approved |
| `/meals` | protected-canonical | verified | pending_production_like_preview | out_of_phase1_approved |
| `/admin` | protected-canonical | verified | pending_production_like_preview | out_of_phase1_approved |
| `/wiki` | protected-canonical | verified | pending_production_like_preview | out_of_phase1_approved |
| `/feedback` | protected-context | verified | pending_production_like_preview | out_of_phase1_approved |
| `/install-app` | protected-context | verified | pending_production_like_preview | out_of_phase1_approved |
| `/articles/how-to-calculate-your-tdee-and-why-most-calculators-get-it-wrong` | public-canonical | verified | pending_production_like_preview | out_of_phase1_approved |
| `/articles/how-much-protein-do-you-actually-need-per-day` | public-canonical | verified | pending_production_like_preview | out_of_phase1_approved |
| `/articles/cutting-vs-bulking-vs-maintenance-how-to-choose-and-how-long-to-stay` | public-canonical | verified | pending_production_like_preview | out_of_phase1_approved |
| `/articles/why-most-macro-trackers-quit-in-week-three-and-how-to-not-be-one-of-them` | public-canonical | verified | pending_production_like_preview | out_of_phase1_approved |
| `/articles/meal-prep-for-macro-tracking-the-approach-that-actually-saves-time` | public-canonical | verified | pending_production_like_preview | out_of_phase1_approved |
| `/articles/when-to-adjust-your-targets-and-when-to-stay-the-course` | public-canonical | verified | pending_production_like_preview | out_of_phase1_approved |
| `/articles/how-to-tell-whether-your-calorie-target-is-wrong-or-your-execution-is-inconsistent` | public-canonical | verified | pending_production_like_preview | out_of_phase1_approved |
| `/articles/why-incomplete-food-logging-should-lower-confidence-not-count-as-failed-adherence` | public-canonical | verified | pending_production_like_preview | out_of_phase1_approved |
| `/articles/how-to-read-a-weight-trend-without-overreacting-to-daily-scale-changes` | public-canonical | verified | pending_production_like_preview | out_of_phase1_approved |
| `/articles/manual-macro-targets-vs-calculator-recommendations-when-each-makes-sense` | public-canonical | verified | pending_production_like_preview | out_of_phase1_approved |
| `/articles/what-observed-tdee-means-and-when-you-should-not-trust-it-yet` | public-canonical | verified | pending_production_like_preview | out_of_phase1_approved |
| `/articles/why-historical-targets-matter-when-reviewing-old-food-logs` | public-canonical | verified | pending_production_like_preview | out_of_phase1_approved |
| `/articles/plateau-water-weight-or-logging-noise-what-to-check-before-changing-calories` | public-canonical | verified | pending_production_like_preview | out_of_phase1_approved |
| `/articles/protein-is-on-target-but-calories-are-not-how-macro-crowding-happens` | public-canonical | verified | pending_production_like_preview | out_of_phase1_approved |
| `/articles/how-to-build-repeat-meals-without-eating-the-exact-same-thing-every-day` | public-canonical | verified | pending_production_like_preview | out_of_phase1_approved |
| `/articles/a-30-day-macro-review-what-to-look-at-before-changing-your-plan` | public-canonical | verified | pending_production_like_preview | out_of_phase1_approved |

### Production integrations/contracts

| Integration | Current migration owner | Implementation disposition | Cutover evidence | Platform note |
| --- | --- | --- | --- | --- |
| `brain-domain` | `src/core/engine/** + src/domain/**` | verified | not_applicable | shared canonical business logic |
| `firebase-auth-web` | `src/platform/auth/authService.web.ts + src/lib/firebase/auth.js` | verified | pending_production_like_preview | native provider completion remains Phase 2 |
| `firebase-data-firestore` | `src/data/firebase/firebaseDataService.web.ts + src/lib/firebase/**` | verified | pending_safe_account_regression | native provider completion remains Phase 2 |
| `firebase-functions` | `functions/**` | verified | pending_safe_account_regression | shared backend |
| `firebase-auth-helper-rewrite` | `vercel.expo-preview.json` | verified | pending_production_like_preview | web only |
| `environment-client-bridge` | `src/runtime/config/clientEnvironment.ts` | verified | pending_preview_env_class_check | web/native public config boundary |
| `paddle-web` | `src/platform/billing/billingService.web.ts` | verified | pending_production_like_preview | web only; native billing Phase 2 |
| `revenuecat-native` | `src/platform/billing/billingService.native.ts` | out_of_phase1_approved | not_applicable | Phase 2 |
| `adsense-web` | `src/platform/ads/adsService.web.ts + src/components/ads/AdSlot.jsx` | verified | pending_production_like_preview | web only |
| `native-ads` | `src/platform/ads/adsService.native.ts` | out_of_phase1_approved | not_applicable | Phase 2 |
| `consent` | `src/stores/consentStore.js + web integration owners` | verified | pending_production_like_preview | native presentation/provider consent work remains Phase 2 |
| `ga4-web` | `src/platform/analytics/analyticsService.web.ts` | verified | pending_production_like_preview | native analytics Phase 2 |
| `observability-web` | `src/platform/observability/observabilityService.web.ts` | verified | pending_production_like_preview | native crash provider Phase 2 |
| `turnstile-public-submissions` | `src/platform/bot-protection/botProtectionService.web.ts + public submission API` | verified | pending_production_like_preview | web only |
| `seo-static-html` | `src/web/seo/** + src/web/seo/routeManifest.js` | verified | pending_production_like_preview | web only |
| `pwa` | `public/manifest.webmanifest + public/sw.js + web bootstrap` | verified | pending_installed_pwa_regression | web only |
| `vercel-web` | `vercel.expo-preview.json + scripts/build-expo-web.mjs` | verified | pending_production_like_preview | web only |
| `scanner-web` | `src/features/assisted-entry/**` | verified | pending_safe_account_regression | native camera/scanner Phase 2 |

### Phase 1M parity conclusion

- **Implementation parity:** all current production/static routes and required web/shared integration owners are classified; no unclassified route/integration remains.
- **Approved Phase 2 scope:** finished native feature presentation/providers for auth, billing, ads, analytics/crash reporting, scanner/camera, charts, gestures/keyboard/sheets and store polish remain Phase 2 rather than Phase 1 defects.
- **Still required before Phase 1 production exit:** one focused web/PWA regression/build checkpoint, production-like Vercel preview/runtime evidence, installed-PWA checks, safe authenticated/account/integration checks, actual iOS/Android development compile/launch viability, cutover rehearsal, and separate production approval.
- **Retirement:** Vite/React DOM bootstrap/Capacitor stay intact until Expo production is stable. See `PHASE-1M-CUTOVER.md` and `LEGACY-RETIREMENT-MANIFEST.md`.

Migration status values:

- `legacy reference` — current React/Vite/Capacitor implementation is the verified source behavior.
- `not started` — target Expo/RN implementation does not exist yet.
- future statuses must be evidence-based: `in progress`, `web parity verified`, `native compile verified`, `native device verified`, `complete`, or `approved exception`.

## Expo web presentation/auth regression note — 2026-09-09

Post-deployment verification found that the initial public theme boundary exposed derived-token contrast problems on `/login`, the shared SVG brand mark could lose its gradient paint, Expo auth did not carry forward the legacy completed-popup handoff clear, and protected web presentation no longer received the document-level authenticated theme/accent attributes formerly owned by legacy `App.jsx`. Source corrections now live at the shared public chrome, brand primitive, auth session boundary and Expo web bootstrap respectively. These rows remain **pending live verification** until the corrected forward Expo build is deployed and checked on `/`, `/login`, Google sign-in completion and representative protected navigation/theme states.

## Public web theme invariant — 2026-09-09

All public marketing/auth web surfaces rendered through `PublicSiteChrome.web.tsx` use an independent public theme boundary. The current public palette is intentionally seeded from the approved authenticated dark appearance, but it is owned by `data-public-theme="default"` / `publicTheme.web.css` rather than the authenticated `data-theme` or accent configuration. Changing authenticated theme/accent settings must not restyle public web pages. Native public fallback behavior is unchanged by this web-only decision.

Reuse classification:

- `direct likely` — logic/data code is already platform-neutral enough to reuse with limited structural changes.
- `contract reuse` — behavior/interface should be preserved, but provider/runtime implementation changes.
- `conceptual rebuild` — UI/DOM/CSS/WebView mechanism must be reimplemented in RN primitives.

## A. Route and product screen inventory

| Area / route | Current implementation owner | Current status | Migration category | Required parity | Reuse likely | Conceptual reimplementation | Platform specialization | Migration status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Landing `/` | `src/features/public/LandingScreen.jsx`, `PublicRouter.jsx`, route manifest/prerender | Active public canonical route | public web/SEO | Content, responsive layout, CTA/navigation, static HTML, canonical metadata | contract/content reuse | UI layer | Web semantic/static implementation expected | Phase 1G candidate — Expo static content migrated; formal export/visual parity pending |
| Features `/features` | `src/features/public/FeaturesScreen.jsx` | Active public canonical route | public web/SEO | Content, navigation, static HTML, SEO | contract/content reuse | UI layer | Web semantic/static implementation expected | Phase 1G candidate — Expo static content migrated; formal export/visual parity pending |
| Pricing `/pricing` | `src/features/public/PricingScreen.jsx` | Active public canonical route | public web/billing presentation | Plan presentation, navigation, static HTML, SEO; provider logic stays separated | contract reuse | UI layer | Web Paddle links/checkout behavior | Phase 1J candidate — presentation remains migrated and Paddle provider calls are now reached through `BillingService.web`; formal gate pending |
| About `/about` | `src/features/public/AboutScreen.jsx` | Active public canonical route | public web/SEO | Content/trust/navigation/metadata | contract/content reuse | UI layer | Web semantic HTML acceptable | Phase 1G candidate — Expo static content migrated; formal export/visual parity pending |
| Methodology `/methodology` | `src/features/public/MethodologyScreen.jsx`, `methodologyContent.js` | Active public canonical route | public web/SEO | Current methodology content and evidence framing | direct content reuse | UI layer | Web semantic HTML expected | Phase 1G candidate — content/references/update dates migrated; formal export parity pending |
| Contact `/contact` | `ContactForm`, `PublicBotProtection`, Functions submission path | Active public canonical route | public web + backend integration | Form/content/error/success/security/Turnstile contract | direct current-form reuse | form UI | Web Turnstile/provider specialization | Phase 1J candidate — Expo web restores current Contact form through the web bot-protection adapter; Functions/security contract unchanged |
| Support `/support` | `InfoPageScreen`, public content | Active public canonical route | public web/SEO | Content/navigation/static HTML | direct content reuse | UI layer | web-first | Phase 1G candidate — static help content/navigation migrated; formal export parity pending |
| Articles `/articles` | `ArticlesScreen.jsx`, article registry/content | Active public canonical hub | public web/SEO | 16 article discovery, semantics, links, static HTML | direct content reuse | UI layer | web-first semantic output | Phase 1G candidate — hub/pillars/reading paths migrated; formal export parity pending |
| Article detail `/articles/:slug` | `ArticleDetailScreen.jsx`, `features/public/articles/**` | 16 canonical article routes | public web/SEO | Exact slugs/content/metadata/schema/discoverability | direct content reuse | UI layer | web static route rendering | Phase 1G candidate — 16 registry-owned article pages migrated through static params; formal export parity pending |
| Roadmap `/roadmap` | `RoadmapScreen.jsx` | Active public canonical route | public web/SEO | Content/navigation/metadata | content reuse | UI layer | web-first | Phase 1G candidate — shared static content migrated; formal export/visual parity pending |
| Careers `/careers` | public content + router | Active public canonical route | public web/SEO | Content/navigation/metadata | content reuse | UI layer | web-first | Phase 1G candidate — Expo static content migrated; formal export parity pending |
| Terms `/terms` | `src/features/legal/TermsScreen.jsx` | Active public canonical/legal route | legal/public | Current legal content and canonical route | content reuse | UI layer | web semantic; native may link/app-render as approved | Phase 1G candidate — current legal document reused in Expo web; formal export parity pending |
| Privacy `/privacy` | `src/features/legal/PrivacyScreen.jsx` | Active public canonical/legal route | legal/public | Current privacy content and route | content reuse | UI layer | platform wording may require truthful native additions | Phase 1G candidate — current legal document reused in Expo web; formal export parity pending |
| Cookies `/cookies` | public info content/runtime | Active public canonical route | legal/consent | Current web cookie content | content reuse | UI layer | native copy must not falsely describe cookies | Phase 1G candidate — cookie-policy content migrated; authenticated consent controls remain Phase 1H/1J |
| Login `/login` | `src/features/auth/LoginScreen.jsx`, `src/lib/firebase/auth.js`, `src/platform/auth/**`, `src/runtime/auth/**` | Public noindex auth resolver | auth/session | Same Firebase users, provider/error/startup semantics | contract reuse | UI layer | Firebase JS web active; native provider shell fail-closed until Phase 2 | Phase 1H candidate — web login/providers/session migrated through shared boundary; native provider activation deferred |
| FAQ `/faq` | public info runtime | Utility noindex route | support | Content and route access behavior | content reuse | UI layer | web-first / app link possible | Phase 1G candidate — utility noindex content migrated; formal export parity pending |
| Troubleshooting `/troubleshooting` | public info runtime | Utility noindex route | support | Content and route access behavior | content reuse | UI layer | web-first / app link possible | Phase 1G candidate — utility noindex content migrated; formal export parity pending |
| Status `/status` | public info runtime | Utility noindex route | support | Content and route access behavior | content reuse | UI layer | web-first | Phase 1G candidate — utility noindex content migrated; formal export parity pending |
| Delete Account `/delete-account` | `DeleteAccountScreen.jsx`, Functions endpoints | Utility noindex account route | account lifecycle | Request/status/restore/security semantics | contract reuse | UI layer | provider-neutral backend; platform presentation may differ | Phase 1G candidate — public noindex deletion guidance migrated; signed-in deletion flow remains Phase 1I |
| Onboarding `/onboarding` | `OnboardingFlowScreen.jsx` + components/store/domain/Brain; Expo `AuthRouteBoundary` | Authenticated routing state | core feature | All current input steps, recommendation, persistence, welcome/startup transitions; master-plan manual-target expectation is **not present in the current legacy reference** and is a documented Phase 1A evidence exception rather than a fabricated baseline state | business/domain direct; UI conceptual | yes | native controls/gestures vs web desktop controls | legacy reference / not started |
| Today `/today` | web Dashboard + shared dashboard/store/Brain owners | Protected noindex core route | core feature | Hero metrics, logs, target context, guidance, feedback, chart meaning | shared domain/store/view-model | real RN Today + SVG progress rings | RN list/interactions + native chart renderer | source implemented; device QA pending |
| History `/history` | `HistoryScreen.jsx` + components/store/repos | Protected noindex route | core feature | Ranges, grouping, historical targets, deletion, errors/cache | domain/store/repo contracts | UI conceptual | native virtualized list likely | legacy reference / not started |
| Quick Log `/quick-log` | `QuickLogScreen.jsx`, `QuickAddComposer.jsx` | Protected noindex route | core feature | Search/filter/fast logging/validation/feedback | domain/store contracts | UI/composer conceptual | native keyboard/sheet | legacy reference / not started |
| Meals `/meals` | `FoodLibraryScreen.jsx` + template components/store/repos | Protected noindex route | core/premium feature | Templates, create/edit/log, limits, auto-log, filters, feedback | domain/store contracts | UI/composer conceptual | native sheet/picker; web rendering | legacy reference / not started |
| Insights `/insights` | web Insights + Brain/view-model + Recharts | Protected noindex route | intelligence/chart feature | Ranges, highlights, adherence/consistency, guidance, current chart meaning | shared Brain/view-model + chart presentation contract | real RN Insights + SVG native charts | Recharts.web / SVG.native | source implemented; performance/device QA pending |
| Projection `/projection-simulator` | web Projection + shared projection engine/controller | Protected noindex route | intelligence feature | Same formulas/target-aware interpretation/realism warnings/chart paths | canonical engine + shared chart presentation contract | real RN Projection + SVG native chart | platform renderer differs, numerics shared | source implemented; device QA pending |
| Profile `/profile` | `ProfileScreen.jsx`, profile components/store/repos | Protected noindex route | account/core feature | Identity/profile fields, photo, targets, subscription access | domain/store/repo contract | UI/forms conceptual | native image picker/storage surface | legacy reference / not started |
| Premium `/premium` | `PremiumPlansScreen.jsx`, premium shared components, billing store/libs | Protected noindex route | billing/premium | Entitlement display, plan UX, purchase/restore per provider | entitlement contract reuse | UI conceptual | Paddle.web / RevenueCat.native | **Phase 2I native source implemented:** real RevenueCat React Native offering/purchase/restore UI is active behind the shared Firestore entitlement contract; dependency/native/store/webhook validation remains pending |
| Notifications `/notifications` | `NotificationsScreen.jsx` | Protected noindex route | utility | Existing in-app behavior | contract/content reuse | UI layer | native push is later additive capability | legacy reference / not started |
| More/settings `/more` logical destination | `MoreScreen.jsx`, `MoreOverlay.jsx`, `moreContextScreens.jsx` | App destination; Vercel noindex header exists; route ownership needs continued exact verification | navigation/utility | Existing menu sections and allowed contextual screens | contract reuse | UI/navigation conceptual | native navigation/sheet may differ | legacy reference / not started |
| Admin `/admin` | `AdminScreen.jsx`, `adminApi.js`, Functions admin endpoints | Protected noindex admin route | web/admin | Authorization and operational tooling | contract reuse | UI layer | may remain web-focused inside universal repo | legacy reference / not started |
| Wiki `/wiki` | `FitmacrosWikiScreen.jsx`, `wikiContent/**` | Protected noindex admin/documentation route | web/admin docs | Existing authorization/content/navigation behavior | content reuse | UI layer | may remain web-focused | legacy reference / not started |

### Route topology baseline

Verified from `src/legacy-app/seo/routeManifest.js`:

- 45 manifest routes total.
- 29 indexable public canonical routes.
- 5 public noindex routes (`/login` plus 4 utility routes).
- 11 protected noindex routes.
- `vercel.json` additionally contains an explicit noindex header for `/more`; route behavior must continue to be verified from app routing rather than inferred from the header.

## A.1 Phase 1B.2 route-shell checkpoint

Phase 1B.2 migrates **route ownership and shell boundaries only**, not the product screens listed above. The route files under `src/app/**` are placeholders whose job is to reserve the correct universal URL and shell. Current behavior remains owned by `src/legacy-app/**` plus the existing feature/component/store layers.

| Route class | Current production/reference owner | New universal owner | Phase 1B.2 result | Product parity status |
| --- | --- | --- | --- | --- |
| Indexable public static paths | `src/legacy-app/seo/routeManifest.js` + public features/prerender | `src/app/(public)/**` | canonical path placeholders established | feature/content/SEO not migrated |
| Articles | legacy article registry + route manifest | `src/app/(public)/articles/index.tsx` + `[slug].tsx` | hub + dynamic slug path shape established | static params/content/metadata deferred to 1B.3/feature migration |
| Login | legacy public router/auth feature | `src/app/(auth)/login.tsx` | auth shell path established | auth/session UI not migrated |
| Onboarding | legacy auth/bootstrap + onboarding feature | `src/app/(onboarding)/onboarding.tsx` | dedicated onboarding shell path established | onboarding behavior not migrated |
| Protected manifest routes | legacy route config/manifest + AppShell | `src/app/(protected)/**` | 11 canonical protected paths established | auth gating/navigation/product UI not migrated |
| Authenticated More-context URLs | legacy `authenticatedMoreScreenAccess.js` | protected placeholders for `/feedback` and `/install-app`; public utility/legal URLs remain under public route group | verified URL reservation only | contextual More behavior not migrated |
| Logical More destination | current `MoreScreen`/`MoreOverlay` state | no `/more` Expo route | no canonical route invented because current resolver does not expose one | navigation behavior deferred |
| Platform shell | current DOM/Capacitor shell behavior | `src/navigation/shells/PlatformRouteShell.*` | web/native shell boundary established; native safe area isolated | top/bottom nav, auth, keyboard, gestures, and feature chrome not migrated |

## B. Shared UI/system inventory

| System | Current implementation location | Current status | Migration category | Required parity | Reuse likely | Platform-specific expected | Migration status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| App shell | `src/components/layout/AppShell.jsx`, `ContentFrame.jsx` | Active shared shell with lazy screens/readiness/preload | shell | Navigation/content/crash/loading behavior | contract reuse | web/native shell split likely | legacy reference / not started |
| Top navigation | `TopNav.jsx` | Active | navigation | Labels/actions/visibility/route behavior | contract reuse | native header behavior may differ | legacy reference / not started |
| Bottom navigation | `BottomNav.jsx` | Active | navigation | Five primary tabs and app-state behavior | contract reuse | Expo Router native tabs/stack expected | legacy reference / not started |
| `FoodEntryRow` | `src/components/ui/FoodEntryRow.jsx` | Shared across Today/History/Quick Log/Meals | shared UI | Nutritional hierarchy, actions, async feedback, accessibility | content contract reuse | interaction wrapper may differ | legacy reference / not started |
| Composer system | `BottomComposer.jsx` + shared composer components | Active DOM/WebView sheet/modal contract | high-risk UI | Content, focus visibility, scroll, dismissal, actions, drag intent | content contract reuse | web shell + native sheet/gesture shell | legacy reference / not started |
| Quick Add composer | `features/quick-log/components/QuickAddComposer.jsx` | Active | feature composer | Existing fast log form/action semantics | domain/form contract reuse | native keyboard/sheet | legacy reference / not started |
| History adjustment editor | `features/history/components/HistoryAdjustmentEditor.jsx` | Active | feature composer | Adjustment validation/save/delete semantics | contract reuse | native sheet/form | legacy reference / not started |
| Meal composer | `MealComposerForm.jsx` + Meals screen ownership | Active | feature composer | Create/edit template fields/actions | contract reuse | native sheet/picker | legacy reference / not started |
| Consent sheet/banner | `components/consent/**`, `lib/consent/**` | Active | consent/platform | Preference semantics and gating outcomes | contract reuse | presentation/storage/provider can differ | Phase 1B.4 service boundary established; UI/native implementation not migrated |
| Dialog/overlay primitives | `components/ui/overlays/**`, `DialogOverlay.jsx`, `SheetOverlay.jsx` | Active | shared UI | focus, dismissal, scroll lock, accessibility | conceptual rebuild | yes | legacy reference / not started |
| Forms | `FormField`, `SharedFormControls`, specialized input components | Active | shared UI | validation, labels, input semantics | contract reuse | native inputs/pickers vs web HTML | legacy reference / not started |
| Date control | `FormattedDateField.jsx`, related tests | Active | shared UI | Same accepted dates/format/domain values | contract reuse | native date picker likely | legacy reference / not started |
| Toasts/feedback | `GlobalFeedbackLayer`, `ToastNotice`, UI store | Active | shared UI/state | Short feedback and async action semantics | store contract reuse | renderer differs | legacy reference / not started |
| Loaders/readiness | `CenteredLoader`, `ScreenSkeletons`, `InitialScreenReadinessBoundary`, auth loader messages | Active | shell/shared UI | Real lifecycle loading; no duplicate/fake loaders | contract reuse | renderer differs | legacy reference / not started |
| Charts | `src/lib/charts/rechartsAdapter.jsx`, web chart components + shared chart presentation contract | Recharts web retained | chart | Numerical meaning, target lines, labels, interaction/accessibility summaries | shared view-model/presentation reuse | Recharts.web / react-native-svg.native | Phase 2G source implemented; runtime performance/accessibility pending |
| Ads | `components/ads/AdSlot.jsx`, `lib/ads/**`, `lib/config/adsConfig.js` | Active web AdSense gating; live rollout controlled | platform integration | placement/premium/consent/host gates | policy contract reuse | AdSense.web / AdMob.native later | Phase 1B.4 provider boundary established; feature renderer not migrated |
| Premium gating | `components/premium/**`, billing store/domain | Active | shared product policy | Firestore entitlement interpretation and UI gating | direct/contract reuse | billing provider differs | **Phase 2I native source implemented:** Firestore `users/{uid}/entitlements/premium` remains durable gating authority; RevenueCat CustomerInfo is immediate purchase/restore UX only |
| PWA install/runtime | `lib/pwa/**`, manifest/service worker/offline page | Active | web/PWA | install/update/offline/recovery/access behavior | contract reuse | web only | legacy reference / not started |
| Scanner/camera | `features/assisted-entry/**`, `CameraComposerView`, `InAppCameraPanel`, ZXing/browser APIs | Active browser path | assisted entry | Provider/API/quota/save/error semantics | service contract reuse | browser camera vs expo-camera native | Phase 1B.4 camera boundary established; scanner feature/native camera not migrated |
| Responsive/mobile web | CSS modules/tokens + mobile validators | Active | web UI | Current breakpoints/layout intent | conceptual rebuild in RN styles | web/native specializations | legacy reference / not started |
| Accessibility | shared components, skip nav, tests/validators | Active guardrails | cross-cutting | labels/focus/touch/contrast/no new noise | behavior contract | semantic web vs RN accessibility props | legacy reference / not started |

## C. Backend/business/data inventory

| System | Current implementation location | Current status | Migration category | Required parity | Reuse likely | Platform-specific expected | Migration status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Firebase client config | `src/lib/firebase/client.js`, `src/lib/config/runtimeConfig*` | Active Firebase JS SDK client | data/platform | Same project/config semantics/emulator behavior | contract reuse | JS SDK web / RNFirebase native | Phase 1D accepted implementation preserves Firebase JS web/emulator behavior, records shared schema/env contracts, and provides a browser-free RNFirebase-target native compile shell; live native provider activation not yet claimed |
| Firebase Auth | `src/lib/firebase/auth.js`, `authProviders.js`, `nativeGoogleAuth.js`, auth store | Active | auth/platform | Same UIDs/session/onboarding resolution/providers actually supported | contract reuse | web/native providers | Phase 1D accepted implementation makes the auth contract provider-neutral, preserves Firebase JS web behavior and adds a fail-closed RNFirebase-target native compile shell; Phase 1H still owns real auth/session migration |
| Firestore rules | `firestore.rules` | Active fail-closed contract | backend/security | Same security semantics; backward compatible during dual-client window | direct preserve | none by UI platform | legacy reference / not started |
| Firestore indexes | `firebase.indexes.json` | Active | backend/data | Preserve required query indexes | direct preserve | none | legacy reference / not started |
| Storage rules | `storage.rules` | Active profile/meal image ownership | backend/security | Preserve access rules and object semantics | direct preserve | client provider differs | legacy reference / not started |
| Cloud Functions | `functions/index.js` + helper modules/tests | Active separate Node 22 project | backend | Preserve endpoints/server-owned mutations/webhooks | direct preserve | no Expo route replacement | legacy reference / not started |
| Profile data | `profileRepo`, `profileStore`, `domain/profile*` | Active | data/domain | Existing document compatibility and onboarding fields | direct/contract reuse | repo provider differs | legacy reference / not started |
| Targets | `targetRepo`, `targetStore`, `domain/targets.js`, Brain target modules | Active | data/domain/Brain | Target provenance/history/active semantics | direct reuse | none in business logic | legacy reference / not started |
| BMR/TDEE/macros | `src/core/engine/physiology/**`, metabolism/targets/domain macros; universal entry via `src/runtime/brain/**` | Active canonical logic; universal wrapper established | Brain/domain | Numerically equivalent outputs | direct canonical reuse through runtime | none | Phase 1B.5 runtime-compatible; feature consumers not migrated |
| Adherence/consistency | Brain behavior/progress/presentation modules; universal entry via `src/runtime/brain/**` | Active canonical logic; universal wrapper established | Brain | Same formulas and target-aware interpretation | direct canonical reuse through runtime | none | Phase 1B.5 runtime-compatible; feature consumers not migrated |
| Guidance/recommendations | Brain recommendations/presentation/surface modules; universal entry via `src/runtime/brain/**` | Active canonical logic; Today/Insights wrappers established | Brain | Same outputs for equivalent inputs | direct canonical reuse through runtime | presentation renderer only | Phase 1B.5 runtime-compatible; feature consumers not migrated |
| Projections | Brain projection + feature projection boundary; universal entry via `src/runtime/brain/**` | Active; universal projection wrapper established | Brain/domain | Same calculations/realism checks | direct canonical reuse through runtime | UI/chart only | Phase 1B.5 runtime-compatible; feature consumers not migrated |
| Brain memory/strategy | `src/core/engine/memory/**`, strategy lifecycle + stores/repos; neutral input snapshot under `src/runtime/state/**` | Active hardened Brain v2 contract; state input boundary established | Brain/data | Preserve memory/lifecycle/review receipts/suppression behavior | direct/contract reuse | persistence provider differs | Phase 1B.5 runtime-compatible; persistence/features not migrated |
| Daily logs | `dailyLogRepo`, `dailyLogs/**`, daily log store, Functions endpoints | Active | data/domain | Read/write payloads, server-owned mutations, historical target snapshots | contract reuse | SDK/provider differs | legacy reference / not started |
| Meals/templates | `templateRepo`, template store/domain, Functions template endpoints | Active | data/domain | Limits, mutations, images, logging semantics | contract reuse | SDK/UI differs | legacy reference / not started |
| Auto-log | `domain/autoLog.js`, `autoLogServerSync.js`, template/store/Functions scheduled logic | Active premium/server-sync architecture | data/domain/backend | Premium-only slots/reconciliation/scheduling/no ordering drift | direct/contract reuse | lifecycle triggers need care | legacy reference / not started |
| Weight logs | `weightLogRepo`, store/domain | Active | data/domain | Same day-key/weight history behavior | direct/contract reuse | provider differs | legacy reference / not started |
| Billing entitlement | `billingRepo`, billing store/domain, Functions billing helpers | Active | product policy/backend | `users/{uid}/entitlements/premium` remains gating authority | direct/contract reuse | Paddle web / RevenueCat native | **Preserved/active:** web Paddle and native RevenueCat both converge on the existing backend-normalized Firestore Premium entitlement; Phase 2I adds no client-side durable entitlement write |
| Paddle web billing | `src/lib/firebase/paddleBilling.js`, Functions Paddle endpoints/webhook | Active web provider | platform billing | Checkout/portal/environment/entitlement sync | contract reuse | web only | Phase 1B.4 web billing adapter delegates to current Paddle owner; UI not migrated |
| RevenueCat native billing | `src/lib/billing/revenueCat*`, Functions webhook | **Phase 2I React Native source implemented** | platform billing | Product/package/entitlement IDs and backend sync contract | contract reuse | `react-native-purchases` + native store flows | Native SDK config/offering validation, Firebase-UID identity, purchase/restore, CNG Android launch-mode hardening and Firestore refresh are implemented; real store/sandbox/webhook/native-build evidence remains pending |
| Analytics | `src/lib/observability/analytics.js`, `eventCatalog.js`, consent runtime | Active GA4/transport under consent | platform observability | Shared event names/properties/consent semantics | contract reuse | GA web / native provider later | Phase 1B.4 analytics provider boundary established; native provider pending |
| Consent storage | `src/lib/consent/**` | Active scoped localStorage web model | platform/privacy | Preference meanings and deterministic state | contract reuse | native storage/CMP differs | Phase 1B.4 consent/storage boundary established; native model pending |
| Ad policy | `adsConfig`, runtime guards, AdSlot | Active | product/platform policy | placement/premium/consent/host policy | contract reuse | provider renderer differs | Phase 1B.4 web policy/provider adapter established; AdMob pending |
| Public submissions | Functions contact/feedback/security/Turnstile helpers | Active | backend/web | Input/security/rate-limit behavior | direct preserve | web Turnstile surface | legacy reference / not started |
| Account deletion | Functions deletion/status/restore + screen | Active | backend/account | Same lifecycle/security/retention semantics | direct/contract reuse | UI platform differs | legacy reference / not started |

## D. Testing and release architecture inventory

| Area | Verified current owner/status | Migration requirement |
| --- | --- | --- |
| Unit/integration tests | Vitest 3.x, `vite.config.js` test config, 245 source test/spec files | Preserve pure logic tests first; do not mass-convert during UI rewrite. |
| Brain scenario suite | `src/core/engine/scenarios/**`, 31 named scenarios | Treat as migration golden/regression asset; output drift blocks dependent migration. |
| Architecture boundaries | `src/lib/architecture/*Boundary.test.js` | Preserve and extend to platform boundaries. |
| Firestore rule tests | `tests/firestore/**`, repo-owned emulator runner | Must pass before rules deployment. |
| Functions tests | `functions/*.test.js`, separate package lifecycle | Keep separate from frontend migration. |
| Repository validators | `scripts/validate-*.mjs`, package scripts | Update rather than delete when ownership changes. |
| PWA validators | PWA asset/runtime/install/screen-access validators | Rebuild for Expo output paths while preserving behavior. |
| Native validators | Capacitor/native phase/readiness validators | Remain valid for legacy reference until retirement; future Expo-aware validators added deliberately. |
| Release planner | `scripts/plan-release.mjs` | Future classifier must understand Vercel/Firebase/EAS/native binary/EAS Update/docs-only classes. |
| Packaging | `scripts/package-local-repo-zip.sh` | Preserve complete-repo handoff; future CNG generated dirs/build artifacts excluded when Expo owns native generation. |
| Env handling | `.env`, `.env.development`, `functions/.env`, runtime config | Phase 1D accepted implementation maps client-safe VITE names explicitly to EXPO_PUBLIC names in `src/runtime/config/clientEnvironment.ts`; Functions/server-only key families remain separate and values are never copied into docs/source. |

## E. Current env-variable families to migrate later

Verified client-facing families in code/config include:

- `VITE_APP_*`
- `VITE_FIREBASE_*`
- `VITE_PADDLE_*`
- `VITE_REVENUECAT_*`
- `VITE_ANALYTICS_DEBUG`
- `VITE_SENTRY_DSN`
- `VITE_TURNSTILE_SITE_KEY`
- `VITE_ADSENSE_*`
- `VITE_OBSERVABILITY_INGEST_URL`

Functions/server-only families include Paddle/RevenueCat webhook and API secrets, Resend secrets, public-origin allowlists, and other backend configuration. These must never be promoted to `EXPO_PUBLIC_*` merely to simplify migration.

No env values are recorded in this documentation.

## Phase 1B.1 foundation checkpoint

Phase 1B.1 deliberately migrates **no product parity row**. The foundation exists only to prove repository/tooling ownership before route/feature work.

| Foundation item | Legacy owner preserved | New universal owner | Current result | Product parity status |
| --- | --- | --- | --- | --- |
| App runtime entry | `src/main.jsx` + Vite scripts | `package.json#main = expo-router/entry` for Expo commands | coexists; legacy remains production/reference | no feature migrated |
| Route root | current Vite orchestration now preserved at `src/legacy-app/**` | standard Expo `src/app/**` | Phase 1B.2 route groups/placeholders established | route structure migrated; product parity not started |
| Bundler | Vite | Metro via `metro.config.cjs` | both configs present; Vite remains production build | web cutover not started |
| Type system | JS/JSX legacy | strict TypeScript baseline with JS allowed | no mass conversion | behavior unchanged |
| Native configuration | legacy Capacitor baseline preserved in full-repo backups + `capacitor.config.json` retained during Phase 1 | `app.config.ts` + expo-dev-client/CNG | Phase 1B ownership transfer accepted; generated native roots are ignored/untracked | native compile parity deferred |
| Native build profiles | local Capacitor/Xcode/Gradle workflow | `eas.json` dev/preview/production placeholders | profiles declared; no EAS project/build | native release not started |
| Web/PWA | Vite/Vercel + current PWA/SEO | Expo static-web configuration + migration web/PWA/SEO adapters | source foundation implemented; dependency-backed export evidence pending | Phase 1B.3 candidate |
| Backend/data/Brain | existing Firebase + Brain/domain | `src/data/**` provider boundary; Brain/domain unchanged | Phase 1D accepted implementation completes provider-neutral repository groups, shared schema/Functions contracts, Firebase JS web delegation and RNFirebase-target native compile shells | no product data consumer migrated; Brain parity preserved by non-change |


## Phase 1B.3 web/PWA/SEO foundation checkpoint

Phase 1B.3 establishes the browser delivery/metadata/PWA foundation without migrating page content or switching production hosting. The existing Vite site remains the executable product reference.

| Foundation item | Current/reference owner | New universal owner | Phase 1B.3 result | Remaining parity work |
| --- | --- | --- | --- | --- |
| Static web output | Vite production build | `app.config.ts` + Expo Router static output | `web.output = static` declared; `npm run expo:web:build` added | dependency-backed export must still be run in a capable environment |
| Global web HTML/PWA head | `index.html` + current public assets | `src/app/+html.tsx` | manifest, viewport, theme, favicon/touch icon and global browser metadata established | route/page content parity remains feature migration |
| Route SEO metadata | `src/legacy-app/seo/routeManifest.js` + `routeMetadata.js` | `src/web/seo/RouteSeo.web.tsx` | Expo route placeholders emit current title/description/robots/canonical semantics through a migration bridge | migrate the SEO contract out of legacy ownership only when a later checkpoint can preserve exact behavior |
| Native SEO boundary | not applicable | `src/web/seo/RouteSeo.native.tsx` | native no-op prevents browser head behavior leaking into native | native deep-link metadata belongs to later native work |
| Dynamic article export | 16 current article slugs/prerender flow | `src/web/seo/articleStaticParams.ts` + `/articles/[slug]` | `generateStaticParams` is sourced from the verified current registry | article UI/content itself is not migrated |
| Root public assets | `public/` | same `public/` contract under Expo export | ads.txt, robots, sitemap, manifest, icons and offline assets remain stable owners | exported-root evidence pending |
| PWA service worker | `public/sw.js` + legacy registration | shared web contract + `WebPlatformBootstrap.web.tsx` | worker recognizes both legacy `/assets/` and Expo `/_expo/static/`; late hydration registration is safe | install/offline/update behavior must be tested against actual Expo export before cutover |
| Vercel production | active `vercel.json` for Vite | `vercel.expo-preview.json` migration candidate | production file untouched; candidate preserves security headers/auth-helper rewrite while removing Vite SPA/static rewrites | production switch prohibited until cutover gate |
| Public page presentation | current Vite screens/content | Expo placeholders only | deliberately not migrated | feature/public-content migration later |
| Structured data / article body HTML | current Vite prerender pipeline | not yet migrated | no false parity claim | implement with actual public page migration |

Phase 1B.3 source-level migration status: **implemented and dependency-backed export evidence closed through the accepted Phase 1B.6 gate**. Expo static export generated 100 route outputs and the generated web/PWA/SEO validator passed.


## Phase 1B.4 platform service adapter checkpoint

Phase 1B.4 establishes provider seams only. It does not claim feature parity and does not move any store/screen/Brain consumer onto the new services yet.

| Service area | Current/reference owner | New universal boundary | Web state | Native state |
| --- | --- | --- | --- | --- |
| Auth | `src/lib/firebase/auth.js` | `src/platform/auth/**` | delegates to current Firebase JS Auth behavior | Phase 1D browser-free non-null compile shell targets RNFirebase Auth and remains unavailable/fail-closed until native provider activation |
| Firebase repositories | `src/lib/firebase/*Repo.js` and approved API helpers | `src/data/contracts/firebaseDataService.ts`, `firebaseSchema.ts`, `functionsContract.ts`, `src/data/firebase/**` | current repository/API owners exposed through provider-neutral contracts; shared path/server contracts recorded without changing behavior | Phase 1D browser-free non-null compile shell targets RNFirebase app/auth/firestore/functions/storage and remains unavailable/fail-closed until native provider activation |
| Billing | Paddle + current billing runtime | `src/platform/billing/**` | Paddle delegates retained | RevenueCat RN reserved; current Capacitor provider excluded |
| Analytics | `src/lib/observability/analytics.js` | `src/platform/analytics/**` | GA4/current observability delegates retained | native provider pending |
| Ads | AdSense runtime/policy | `src/platform/ads/**` | AdSense policy/provider delegates retained | AdMob reserved; pending |
| Consent | current consent runtime/storage | `src/platform/consent/**` | current semantics/storage delegates retained | native consent/storage pending |
| Camera | browser media + ZXing camera owner | `src/platform/camera/**` | current camera delegates retained | Expo Camera reserved; pending |
| Local key/value storage | direct browser localStorage owners | `src/platform/storage/**` | safe async localStorage boundary | AsyncStorage/SecureStore reserved; pending |
| Links | browser/native URL mechanics | `src/platform/links/**` | browser URL boundary | `expo-linking` active because it is already in the approved foundation dependency set |
| Haptics | none required on web | `src/platform/haptics/**` | intentional no-op | Expo Haptics reserved; pending |
| Notifications | browser/in-app behavior only | `src/platform/notifications/**` | browser capability/status boundary | Expo Notifications reserved; pending |

`src/app/**`, `src/features/**`, `src/stores/**`, `src/core/**`, and `src/domain/**` are guarded against consuming these adapters during Phase 1B.4. Product behavior therefore remains owned by the existing React/Vite/Capacitor implementation until later migration checkpoints.


## Phase 1B.5 Brain/domain/runtime compatibility delta

| Item | Current canonical owner | Universal migration owner | Required parity | Phase 1B.5 status |
| --- | --- | --- | --- | --- |
| Brain public runtime | `src/core/engine/publicRuntime.js`, `src/core/engine/indexPublic.js` | `src/runtime/brain/**` | Wrapper output must equal canonical output for equivalent inputs | source boundary complete; corrected StackBlitz focused parity suite passed 45/45 |
| Brain calculation formulas | `src/core/engine/**` | no duplicate owner | No formula/recommendation/target/projection drift | canonical non-test engine hashes unchanged from Phase 1B.4 |
| Domain rules | `src/domain/**` | `src/domain/indexPublic.js` + `src/runtime/domain/domainRuntime.ts` | Same product-rule semantics | public runtime barrel complete; only browser-storage capability probe changed |
| Engine/store bridge | `src/stores/coreEngine.selectors.js` | `src/runtime/brain/brainRuntime.ts` for pure engine-output construction | Existing store consumers retain output/API while pure orchestration becomes runtime-neutral | compatibility delegation implemented; store UI/hooks remain legacy |
| Runtime state input | legacy Zustand/Firebase-owned state sources | `src/runtime/state/**` snapshot contract | Shape/normalization only; no duplicated persistence or business decisions | source contract complete; consumers not migrated |
| Golden/regression scenarios | 31 named fixtures under `src/core/engine/scenarios/**` | `src/runtime/brain/brainRuntime.test.ts` compares universal wrapper to canonical runtime | All canonical scenario engine steps remain equivalent | all 31 scenarios verified; engine-owned universal parity coverage passed in corrected focused/full StackBlitz suites |
| Platform/runtime globals | domain modules intended for shared use | canonical domain code with capability-safe access | Import must not require browser-only globals | direct `window.localStorage` ownership removed from template usage-limit import path; native persistence parity not claimed |

Phase 1B.5 does **not** migrate Today, Insights, Projection, targets, meals, auto-log, or any other feature consumer to the new runtime. Their feature/UI parity rows remain legacy-reference/not-started until the authorized feature migration phases.


## Phase 1B.6 foundation integration gate

| Integration surface | Gate owner | Phase 1B.6 state | Remaining work before feature migration approval |
| --- | --- | --- | --- |
| Cross-phase source boundary | `scripts/validate-foundation-integration.mjs` | accepted; placeholder-only routes, legacy Vite ownership, production Vercel ownership, and CNG safety boundary validated | preserve through Phase 1C |
| Public/static binary assets | `scripts/validate-expo-public-assets.mjs` | accepted; 110/110 canonical food icons plus PWA/SEO root assets validated | preserve exact parity |
| Universal web export | `npm run expo:web:build` | accepted; 100 Expo static route outputs generated and web/PWA/SEO export validation passed | production cutover remains later |
| Universal Brain/runtime | `npm run expo:brain:test` | corrected StackBlitz run passed 45/45 focused tests; full suite passed 1347/1347 | no feature consumer migration yet |
| Clean native generation | `scripts/validate-expo-native-prebuild.mjs` | accepted; isolated CNG/prebuild passed, and Phase 1B later removed legacy committed native roots under the explicit backup-recovery exception | Xcode/Gradle compile still later |
| Production ownership | `src/main.jsx`, `vercel.json`, legacy React/Vite product owners | web/PWA production remains legacy/reference; native project source ownership moved to CNG | cutover prohibited until later web/native gates |
| Feature presentation/state | Expo route placeholders only | deliberately not migrated | no feature migration yet; onboarding + Profile fundamentals belongs to master-plan Phase 1I after Phases 1B–1H are accepted |

## Master-plan Phase 1B foundation ledger

Phase 1B is architecture foundation, not product-feature parity. Phase 1B is accepted and establishes Expo SDK 57/TypeScript/Router, `src/app` + Metro, static web output, `expo-dev-client`/CNG, production config identity, coexisting development/preview/production app variants, exact Node `22.23.1`, Expo validation scripts, platform dependency boundaries, and CNG ownership of generated native roots.

| Foundation concern | Legacy/reference owner | Universal candidate owner | Current state |
| --- | --- | --- | --- |
| App bootstrap/tooling | Vite + Capacitor reference | Expo SDK 57 + Expo Router + Metro | accepted foundation; production web/PWA remains legacy |
| Web output architecture | Vite build/prerender | Expo static export | accepted foundation; production cutover remains later |
| Native project ownership | legacy Capacitor roots preserved in checksum-pinned full backups | CNG-generated ignored roots | accepted under explicit 2026-09-07 backup-recovery exception; root `ios/`/`android/` removed from repository source |
| Production app identity | `app.fitmacros.app` | `app.fitmacros.app` | accepted/preserved |
| Development coexistence | legacy workflow | `app.fitmacros.app.dev` / `fitmacros-dev` | accepted foundation |
| Preview coexistence | legacy workflow | `app.fitmacros.app.preview` / `fitmacros-preview` | accepted foundation |
| Runtime toolchain | Node 22 major | `.nvmrc` + EAS Node `22.23.1`; npm lockfile preserved | accepted foundation |
| Provider isolation | legacy SDK imports by current owners | `src/platform/**` + `src/data/**` boundaries | accepted foundation; provider completion belongs to later phases |

The public rows above remain historical provenance for the Expo migration state; they do not mean production has cut over. Phases 1B–1L are accepted at the current checkpoint. The controlling Phase 1M ledger at the top of this file owns current pre-cutover evidence, while Phase 2 owns native product/provider polish.


## Phase 1C Brain/domain contracts — accepted 2026-09-07

2026-09-08 forward audit: canonical Brain/domain/runtime behavior remains unchanged; the Phase 1C and Brain/runtime compatibility guards were narrowed to their own Brain/domain/state runtime ownership so later approved auth/session runtime files cannot create false parity failures.

| Contract area | Canonical owner | Universal public owner | Accepted Phase 1C result | Evidence |
| --- | --- | --- | --- | --- |
| Brain formulas/orchestration | `src/core/engine/**` | `src/runtime/brain/**` delegates to `publicRuntime` | unchanged canonical source; stable top-level typed output added | Workflow 1 `migration:phase1c:validate` PASS |
| Domain product rules | `src/domain/**` | `src/domain/indexPublic.js` + `src/runtime/domain/**` | unchanged canonical rules; typed public domain models added | 56/56 files, 404/404 tests + TypeScript PASS |
| Runtime state input | canonical domain/state shapes | `src/runtime/state/**` | profile/target/history/program-phase inputs explicitly typed | accepted gate |
| Today / Insights / Projection Brain access | current feature view models | approved `indexPublic` / `publicRuntime` surfaces | consumer-boundary guards preserved; no feature migration performed | focused boundary tests passed |
| Brain v2 hardening | canonical 31-scenario catalog | same canonical fixtures + universal parity test | provenance, historical target snapshots, observed TDEE, review receipts/cooldown and conflict suppression preserved | canonical scenario tests passed |

No product screen or formula was migrated/reimplemented by Phase 1C.


## Phase 1D data/Firebase/environment contracts — accepted 2026-09-07

| Contract area | Current/reference owner | Universal owner | Accepted Phase 1D result | Remaining later work |
| --- | --- | --- | --- | --- |
| Auth/data interface | current Firebase repositories/auth owners | `src/platform/auth/**`, `src/data/contracts/**` | provider-neutral contract surface accepted | real provider/session migration remains Phase 1H/native milestones |
| Web Firebase | Firebase JS SDK/current repositories | `src/data/firebase/firebaseDataService.web.ts` | delegates to existing behavior; emulator/security/schema semantics preserved | feature consumers migrate only in controlling feature phases |
| Native Firebase | no active RNFirebase provider flow yet | `src/data/firebase/firebaseDataService.native.ts`, `authService.native.ts` | browser-free non-null fail-closed compile shells accepted | live RNFirebase activation/device validation remains later |
| Functions/server mutations | `functions/**` + existing API owners | shared endpoint catalog only | server ownership preserved; no privileged logic moved client-side | none in Phase 1D |
| Client environment | Vite client-safe env families | `src/runtime/config/clientEnvironment.ts` | explicit safe VITE→EXPO_PUBLIC name mapping accepted | actual deployment env values remain environment-owned |

Formal Workflow 1 evidence: source + platform-adapter validation PASS, **8/8 focused files / 30/30 tests**, TypeScript PASS. No Firebase deployment was required.


## Phase 1E universal design-system/UI-primitives sequencing acceptance — 2026-09-07

| Presentation area | Legacy/reference owner | Universal candidate owner | Current Phase 1E state | Parity / acceptance note |
| --- | --- | --- | --- | --- |
| Design tokens/theme | `src/styles/tokens.css`, `src/styles/globals.css` | `src/design/**` | typed light/dark/accent/macro, typography, spacing, radius, control, shadow, motion and breakpoint roles implemented | values are migrated from approved legacy roles; no redesign claim |
| Core primitives | `src/components/ui/**` + feature CSS | `src/components/primitives/**` | required Button/Pressable/Text/Card/Input/Select/feedback/loading/icon/badge/row/section/toast/overlay interfaces implemented | production screens remain on legacy UI; formal gate pending |
| Input/picker semantics | web form controls/current CSS | `Input.tsx`, `Select.web.tsx`, `Select.tsx` | RN TextInput/inputMode plus semantic web `<select>` and native/universal picker shell | preserves platform-correct control semantics |
| Composer abstraction | `src/components/ui/BottomComposer.jsx` + CSS | shared `ComposerContent` + platform `ComposerShell` | content/presentation split implemented; legacy BottomComposer retained | no DOM workaround port; native gesture hardening remains Phase 2 |
| Accessibility defaults | per-current-component behavior | shared primitive helpers/defaults | role/state, touch target, labels/hints, live-region and modal defaults implemented | screen-level QA comes with migrated consumers |
| Platform import safety | mixed legacy web/runtime ownership | Phase 1E validator + `.web`/`.native` split | browser/native leakage guard implemented | formal Workflow 1 gate deferred |

Current AI source validator and TS syntax transpile pass. The user explicitly accepted Phase 1E for sequencing on 2026-09-07 while keeping `npm run migration:phase1e:validate` deferred; no passing result is fabricated. No feature route moved to these primitives, so route/visual parity is not falsely claimed.


## Phase 1F Expo Router/web route architecture sequencing acceptance — 2026-09-07

| Routing area | Legacy/reference owner | Universal Phase 1F owner | Current state | Parity / acceptance note |
| --- | --- | --- | --- | --- |
| Canonical/static paths | `src/legacy-app/seo/routeManifest.js`, `routes.config.js` | `src/app/**`, `src/navigation/routes/routeContract.ts` | 32 static runtime paths + dynamic article route shape recorded | source validator cross-checks against current legacy path sets; `/more` remains absent |
| Public/indexability policy | legacy SEO manifest + Vercel headers | `routeContract.ts`, `RouteSeo.web.tsx`, `vercel.expo-preview.json` | indexable/noindex roles preserved | Phase 1G now consumes this contract for migrated public presentation; formal route gate remains deferred |
| Protected route shells | legacy tab/context routing | `src/app/(protected)/**`, platform route shells | 11 canonical protected + 2 verified runtime-context paths noindex | no auth/session/feature behavior migrated yet; Phase 1H/1I remain later |
| Article static paths | article registry + legacy SEO routes | `[slug].tsx`, `articleStaticParams.ts` | 16 known slugs drive `generateStaticParams` | formal static-export gate pending |
| Global web head | legacy `index.html` + web policies | `src/app/+html.tsx` | manifest/icons/theme/mobile tags + static AdSense verification preserved | Phase 1J runtime providers initialize through explicit `.web` bootstrap/adapters, not unconditional head scripts |
| Platform route framing | browser/Capacitor shells | `RouteGroupShell` + `PlatformRouteShell.web/native` | web/native layout boundary preserved | no native visual/navigation polish claim |
| Deep-link route intent | browser URLs/current native URL intent | `src/navigation/routes/deepLinkIntent.ts` | canonical path intent is platform-neutral | iOS universal links / Android App Links / provider callbacks remain Phase 2 |

AI source evidence: `npm run migration:phase1f:source:validate` passed, including the existing Expo routing validator. The user subsequently authorized Phase 1G after reviewing the Phase 1F delivery, so Phase 1F is accepted for sequencing while `npm run migration:phase1f:validate` remains deferred. Phase 1G replaces only the public-group placeholders; auth/onboarding/protected feature parity is still not claimed.

## Phase 1G public website / SEO / PWA candidate — 2026-09-07

| Public-web area | Legacy/reference owner | Universal Phase 1G owner | Candidate state | Remaining gate/integration |
| --- | --- | --- | --- | --- |
| Public route presentation | `LandingScreen`, public feature/info/legal screens, `PublicChrome` | `src/app/(public)/**` + `src/features/public/universal/PublicRouteScreen.web.tsx` | 17 static public routes migrated from placeholders to real semantic web content | dependency-backed static export + visual parity evidence |
| Article hub/details | article registry/pillars/methodology + legacy screens | same content owners rendered by Expo; `[slug].tsx` static params | 16 canonical article slugs migrated; update/source metadata rendered | exported HTML/title/excerpt validation pending formal gate |
| Public visual system | `src/styles/globals.css`, public layout primitives/classes | `PublicSiteChrome.web.tsx` + approved legacy public CSS/layout primitives | current class/tokens/nav configuration reused; no redesign | responsive screenshot comparison still required before cutover |
| Route SEO | legacy route manifest/metadata | `RouteSeo.web.tsx` | title/description/robots/canonical/social semantics preserved through verified bridge | real export evidence pending formal gate |
| Root public assets | `public/**` | same root owner | ads.txt/robots/sitemap/manifest/icons/offline/SW preserved | exported-root validation pending formal gate |
| Vercel preview delivery | current `vercel.json` reference | `vercel.expo-preview.json` | current header prefix/security/noindex rules + Firebase auth-helper rewrite preserved | production config remains untouched until Phase 1M |
| PWA runtime | `public/sw.js`, PWA registration/update helpers | same worker + `WebPlatformBootstrap.web.tsx` | Expo `/_expo/static/`, legacy `/assets/`, network-only providers, bounded cache/content-type/offline/update safeguards validated at source level | real installed-PWA QA remains later cutover evidence |
| Contact provider form | legacy ContactForm/Turnstile/Functions submission | `PublicRouteScreen.web` → current `ContactForm` + web bot-protection adapter | current provider-backed form restored in Expo web | formal Phase 1J test/export validation pending |
| Cookie preference controls | legacy consent store/sheet | intentionally not pulled into public renderer | policy document migrated | authenticated session + consent interaction belongs Phase 1H/1J |
| Public analytics/ads runtime | legacy analytics/AdSense under consent | `AnalyticsService.web`, `AdsService.web`, `webIntegrationRuntime.web` | consent/event/ADS gates preserved; provider startup isolated to web | formal Phase 1J test/export/PWA validation pending |

Phase 1G source evidence currently passes for 17 static public routes + 16 article slugs and the evolved Phase 1F/foundation route guards. Formal `npm run migration:phase1g:validate` remains outstanding and intentionally chains the deferred Phase 1E and Phase 1F gates. React/Vite remains production/reference until Phase 1M cutover.


### 2026-09-10 auth entry restoration behavior

Initial `/login` rendering no longer uses a full-screen restoration loader. The public login surface renders immediately while Firebase restores authoritative session state; protected and onboarding routes remain blocked during restoration. Returning browsers with the existing non-sensitive authenticated session hint continue to suppress the public/auth surface pre-hydration until Firebase confirms and redirects, so this change does not make the login page the returning-user startup surface.

### Phase 1H auth/session parity note — 2026-09-07

The Expo route tree now shares one app-level session model for web/native. Web still uses the same Firebase users/UIDs and exact Google/Facebook/email-link implementation through `AuthService.web` and the current `authStore`; `/login` reuses the current `LoginScreen`. Authenticated-vs-guest public CTA behavior and onboarding/protected routing semantics are restored. Actual onboarding/Today/etc. screen presentation is still Phase 1I work, so guarded placeholders are not feature parity. Native provider SDK activation and native Google/Apple/deep-link completion remain Phase 2 and are not claimed.


## Phase 1I protected-feature parity candidate — 2026-09-07

Phase 1I restores **web parity by reusing the current production/reference feature owners** inside a `.web` migration bridge. This is deliberate migration coexistence, not a second web implementation. Native entries are browser-free React Native compile surfaces; actual native compile/launch evidence remains pending and native feature parity is not claimed.

| Phase 1I group | Current/reference web owner reused by Expo web | Web candidate state | Native Phase 1 state | Remaining acceptance evidence |
| --- | --- | --- | --- | --- |
| 1. Onboarding + Profile | `OnboardingFlowScreen.jsx`, `ProfileScreen.jsx` | exact current owners mounted through persistent authenticated runtime; live profile snapshot updates session/onboarding route gate | RN primitive route surface | dependency-backed tests/web export + iOS/Android compile/launch |
| 2. Today / daily logging | `DashboardScreen.jsx` + existing log/target/guidance stores/components | exact current owner | RN primitive route surface | same |
| 3. History | `HistoryScreen.jsx` | exact current owner | RN primitive route surface | same |
| 4. Quick Log | `QuickLogScreen.jsx` | exact current owner; current composer/scanner launch points retained | RN primitive route surface | same |
| 5. Meals/templates + auto-log | `FoodLibraryScreen.jsx`, template store/server mutation owners | exact current owner; `syncMyAutoLogNow` and Premium auto-log gating preserved | RN primitive route surface | same |
| 6. Insights + Projection | web owners + canonical Brain/view-model boundaries | web behavior retained | real native RN surfaces + Phase 2G SVG renderer behind shared chart presentation contract | source implemented; runtime/device QA pending |
| 7. Premium / billing UI | `PremiumPlansScreen.jsx`, Paddle web runtime policy | exact current web owner | RN primitive route surface; no RevenueCat activation | same |
| 8. Notifications / More / account lifecycle | `NotificationsScreen.jsx`, `MoreScreen.jsx`, `MoreOverlay.jsx`, account lifecycle owners | exact current owners/context paths retained | protected routes compile surfaces; public utility native fallback remains non-provider | same |
| 9. Assisted entry/scanner web | `BarcodeScannerComposer.jsx`, `MealScannerComposer.jsx` | current browser scanner entry behavior retained in Quick Log/Meals | native camera/scanner intentionally deferred to Phase 2 | web tests + later native camera Phase 2 |
| 10. Admin + Wiki + remaining protected utilities | `AdminScreen.jsx`, `FitmacrosWikiScreen.jsx`, current authenticated utility owners | exact current owners retained | RN primitive route surfaces | dependency-backed tests + iOS/Android compile/launch |

Protected route-state parity is bridged through the verified `appRouteByTab`, `getAppTabForPath` and `AUTHENTICATED_MORE_PATH_BY_SCREEN` contracts. `/more` remains non-canonical. The persistent web layout keeps the existing bootstrap/warmup runtime mounted across sibling protected URL changes.


## Phase 1J web-only integration parity candidate — 2026-09-07

| Integration | Current/reference owner | Universal Phase 1J owner | Candidate parity state | Remaining evidence |
| --- | --- | --- | --- | --- |
| Paddle web billing | `src/lib/firebase/paddleBilling.js`, billing runtime, Functions entitlement sync | `src/platform/billing/billingService.web.ts` | current checkout/customer/portal provider methods reused; Premium/Profile no longer bypass adapter; native contains no Paddle | focused tests + formal type/web build |
| AdSense web ads | `adsConfig`, `adRuntimeGuards`, `adsense.js`, `AdSlot` | `AdsService.web` + `AdPlacement.web`; native no-op | existing ADS rollout, host, consent and Premium/ad-free gates retained; no AdSense native initialization | focused ads tests + formal web build/PWA |
| Turnstile public bot protection | `publicBotProtection`, Contact/Feedback forms, Functions submissions | `BotProtectionService.web`; native no-op | existing Turnstile behavior reused; Expo `/contact` renders current Contact form; backend contract unchanged | focused component/submission tests + formal export |
| GA4 analytics | `analytics.js`, `eventCatalog`, consent runtime | `AnalyticsService.web` + `webIntegrationRuntime.web` | explicit idempotent startup; same event catalog and consent gate; no unconditional `+html` provider script | analytics tests + formal export |
| Web observability/Sentry | `transport.js`, `sentry.js`, runtime config/context | `ObservabilityService.web` + provider-neutral `observabilitySink` | shared transport no longer imports browser Sentry directly; env/version identity remains unified; native provider pending | transport/observability tests + formal type/build |
| Browser-provider composition | legacy `src/main.jsx` provider bootstrap | `webIntegrationRuntime.web.ts` used by Vite + Expo web bootstrap | one explicit `.web` composition owner; universal/native source guards reject provider/browser leakage | Phase 1J source guard PASS; accepted checkpoint evidence recorded |

Phase 1J changes provider ownership boundaries rather than billing, ads, consent, analytics, Turnstile or observability product semantics. The checkpoint is accepted after direct code audit and accumulated evidence. React/Vite remains production/reference until Phase 1M.


## F. Phase 1K release-pipeline parity checkpoint

| Capability | Legacy/reference owner | Expo migration owner | Phase 1K result | Cutover status |
| --- | --- | --- | --- | --- |
| Web production-style build | root Vite `build` pipeline | `scripts/build-expo-web.mjs`, `web:build` | Expo static export + fitmacros validation/post-processing owned by one linear runner | migration-ready; active production remains Vite until Phase 1M |
| Vercel static hosting | `vercel.json` | `vercel.expo-preview.json` | `dist`, clean URLs, auth rewrite and security/PWA/crawler headers prepared for Expo preview | production promotion deferred to Phase 1M |
| Release classification | legacy Vercel/Firebase/Capacitor-oriented planner | `scripts/plan-release.mjs` | Vercel, Firebase, native validation/build, EAS Update candidate, dependency and no-deploy classifications | active for migration handoffs |
| Full-repo packaging | legacy packaging assumptions | `scripts/package-local-repo-zip.sh` | CNG-safe exclusions for generated `ios`/`android`, `.expo`, build/dependency output while preserving source/config/docs/env | active |
| StackBlitz validation | Vite dev + legacy release scripts | Vite dev remains first-class; Expo `web:build`/`web:preview` are explicit | native providers remain isolated from browser entry points; routine gate stays lightweight | active; full production parity deferred to Phase 1M |

Phase 1K changes deployment/build ownership only. It does not change product behavior or claim Vite/Capacitor retirement.

## G. Phase 1M approved web cutover checkpoint — 2026-09-09

| Capability | Approved production owner | Rollback owner | Current evidence |
| --- | --- | --- | --- |
| Web build/routing | `vercel.json` → `npm run web:build` → Expo static `dist/`, clean URLs | external frozen legacy rollback repository | Expo production is active and forward legacy runtime retirement is complete; stable production parity remains pending |
| Client web environment | `src/runtime/config/clientEnvironment.ts` plus build-time allowlisted alias bridge | existing VITE client-safe values remain readable during transition | missing EXPO_PUBLIC aliases can be populated from matching VITE values during Vercel web build; server-only keys never bridge |
| Live parity verification | short production smoke + representative authenticated browser checks | immediate Vercel/Git rollback if a genuine regression appears | pending successful corrected production deployment |
| Legacy retirement | none yet | Vite/Capacitor retained | blocked until stable Expo production verification |

This checkpoint changes deployment ownership, not feature/business behavior. Native feature/provider completion remains Phase 2, and actual iOS/Android development compile/launch evidence remains required before the Phase 1 hard exit is formally closed.

## 2026-09-14 — Phase 2 final source-completion parity status

Phase 2 product source parity is now classified **implemented** through Phase 2L, including the audited native Profile avatar/photo, server-authoritative quota, account deletion/status/restore and navigation-owned More/settings corrections. Phase 2M source support is also implemented through repository-owned Maestro smoke flows and an executable release-evidence gate.

This does not convert runtime parity into PASS. Current simulator/device behavior, provider/store configuration, accessibility, performance, network loss/recovery, production billing/ads/push/observability delivery and internal distribution remain Phase 2M evidence items. Admin/Wiki remain intentionally web-focused per the authoritative plan; Brain-memory/session-warmup native repositories remain intentionally unactivated because the current native product runtime has no verified consumer requiring them for first release.

