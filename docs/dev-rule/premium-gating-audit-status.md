# Premium gating audit status

Status date: 2026-06-09

## Source of truth

This document reflects the current uploaded repo after the approved premium gating, ads placement, and follow-up hardening slices through PREMIUM-ADS-10B. The repo remains the source of truth for implementation details.


## Implemented in PREMIUM-ADS-10B

- Strengthened the authenticated Go Premium `What you get` Free and Premium benefit wording so the value framing matches the public Pricing page more closely.
- Replaced customer-facing `1W` shorthand in Premium/Pricing plan copy with `one week` wording.
- Clarified Premium benefit language around full history and insights ranges, advanced chart pattern analysis, projection PDF reports, unlimited templates, auto-log, and ad-free tracking.
- Kept the change copy-only: no entitlement, billing, Stripe, ads placement, route, simulator, food logging, onboarding, PWA, nav, or toast behavior was changed.

## Implemented in PREMIUM-02 / PREMIUM-03

- Added a shared premium gate state selector/hook in `src/stores/billingStore.selectors.js`.
- Added reusable locked-feature UI in `src/components/premium/PremiumFeatureGate.jsx`.
- Added app-level premium prompt ownership through `src/components/premium/PremiumPromptProvider.jsx` and `src/components/premium/PremiumPromptContext.js`.
- Kept `usePremiumPrompt` as the screen-facing API so existing screens can continue opening upgrade prompts without reimplementation.
- Wrapped the authenticated app shell in the premium prompt provider so prompts survive source overlay unmounts.
- Removed the premium prompt modal from inside `MoreOverlay`; the More row now opens the shared app-level prompt.
- Protected the Projection Simulator screen itself with `featureKeys.simulator`, so direct route access no longer bypasses the More menu gate.
- Added focused tests for direct simulator gating and app-level prompt persistence.

## Implemented in PREMIUM-04

- Gated Projection report PDF export through `featureKeys.exports` in `ProjectionReportPdfButton`.
- Kept the export button visible but disabled while billing access is still restoring, avoiding a locked-state flash.
- Routed locked PDF export attempts to the shared premium prompt instead of generating a PDF.
- Kept the 1W Insights range available for free users and gated longer Insights ranges through the shared premium prompt.
- Preserved the Insights highlights, trends, and smart analysis layout for the selected allowed range.
- Added focused tests for PDF export gating and Insights range gating.

## Implemented in PREMIUM-05

- Updated `src/features/premium/PremiumPlansScreen.jsx` so the Premium page uses calm customer-facing copy instead of Stripe sandbox, webhook, or implementation-source wording.
- Kept the existing checkout and customer-portal function boundaries unchanged; only the user-facing labels and explanatory text were refined.
- Updated `src/features/premium/PremiumPlansScreen.module.css` so Premium can retain a distinct accent while using fitmacros shared tokens, cards, buttons, spacing, shadows, and responsive behavior.
- Updated `src/components/premium/GoPremiumModal.jsx` and `GoPremiumModal.module.css` so upgrade prompts use the premium token instead of warning/orange styling and continue to use the shared `DialogOverlay`, `Card`, and `Button` primitives.
- Added focused Premium screen tests to guard customer-facing copy and prevent sandbox/webhook implementation wording from returning.

## Implemented in PREMIUM-06

- Moved Stripe checkout success, checkout cancellation, entitlement-sync delay, and entitlement-refresh failure messaging into the centralized toast master instead of the custom `AuthenticatedShell` upgrade banner family.
- Added handling for `?stripe=checkout-cancelled` so cancelled Stripe returns show one calm shared toast and remove the return query parameter.
- Kept successful Stripe checkout entitlement polling intact, including billing snapshot refresh and the existing purchase-completed analytics event.
- Cleaned the Stripe return query parameter after success, timeout, cancellation, or verification failure so billing return messages do not repeat on refresh.
- Fixed the stale offline write test/message contract by aligning `runResilientWrite` and its test with the current centralized offline copy: `You are currently offline.`
- Added focused tests for checkout cancellation, successful checkout verification, verification failure, and offline write blocking.


## Implemented in PREMIUM-07A

- Standardized locked premium menu/button indicators on the shared golden padlock icon instead of text labels or tiny dots.
- Updated `RangeQuickFilterBar` so locked History and Insights ranges render a golden padlock in the upper-right corner of the range button.
- Changed More > Simulator so locked users see the golden padlock as the row icon with no extra Premium text.
- Changed Meals template Auto-log action menu rows so locked users see the golden padlock icon with no extra Premium label.
- Added a shared `LogSectionCard` header-action lock adornment and applied it to the History adjustment action.
- Updated Insights range access so free users can use the 1W Insights surface, while longer ranges open the shared premium prompt.
- Removed the Premium screen sticky bottom CTA and special premium background washes; the page now uses the normal fitmacros card/background hierarchy with gold reserved for Premium buttons/icons.
- Kept the crown as the Premium badge icon in popups and the Premium screen, with heavier stroke weight for better visual balance.
- Set the premium token to a golden color in both light and dark themes.

## Implemented in PREMIUM-07B

- Made History adjustment available on the free plan because it is already constrained by the selected/filtered History dates.
- Updated the frontend feature catalog so `featureKeys.historyAdjustment` resolves as free access for both free and Premium users.
- Updated Stripe entitlement constants so backend-synced free and Premium entitlement payloads also keep `historyAdjustment` available.
- Reworked the authenticated Premium screen again to follow the same app-page/card/list design language used by authenticated pages, without a sticky CTA or separate premium background treatment.
- Updated Premium pricing presentation to clarify that new Premium subscribers get one 14-day trial, while returning trial-used users continue with paid-only checkout.
- Added checkout support for monthly vs annual billing intervals while preserving the existing Stripe Checkout and customer portal boundaries.
- Added a configurable `STRIPE_PREMIUM_TRIAL_DAYS` runtime value that defaults to `14` and passes the trial duration into Checkout subscription data.


## Implemented in PREMIUM-07C

- Updated the annual Premium display price to `$29.99 / year` while keeping the existing environment-based Stripe price id boundary unchanged.
- Added a conditional More menu row directly below the profile card for non-Premium users: crown icon plus `Go Premium` in the premium accent. Premium users do not see this row.
- Rebuilt the authenticated Premium screen around the same app-card language used by authenticated screens: no floating descriptions outside wrappers, no all-caps section labels, no icon backgrounds/borders, no main-card borderlines, and no sticky CTA.
- Kept the crown as the Premium identity badge and the golden padlock as the locked menu/button/range indicator.
- Simplified pricing to side-by-side Monthly and Annual cards, moved benefit comparison into one seamless card section, and added a concise bottom trial CTA section.

## Implemented in PREMIUM-07D

- Kept Monthly and Annual pricing cards side by side on small screens instead of stacking them.
- Changed both plan CTAs to the same visible `Checkout` label with the checkout icon, while keeping Annual as the emphasized premium CTA.
- Corrected the pricing/trial copy so trial eligibility is one-time and checked by the backend before checkout.
- Simplified the bottom trial CTA so it defaults to Monthly after the 14-day trial and removed the secondary `Use monthly instead` action.
- Refined the `What you get` section to make Premium benefits more compelling while keeping Free clearly useful. Premium rows use crown icons; Free rows use check icons.

## Implemented in PREMIUM-07E

- Balanced the side-by-side pricing cards by adding a matching Monthly tagline while Annual keeps the Recommended tagline.
- Clarified that Monthly and Annual support a one-time trial for eligible users, then bill according to the selected plan, with cancellation available anytime.
- Updated the What you get section to use the list-todo section icon, Premium crown subsection icon, golden check bullets for Premium, and accent-colored check icons for Free.
- Removed the Premium popup close X and removed the premium chip border.
- Added the shared `accentOutline` button variant and reused it for the Premium popup Maybe Later action and the Monthly checkout button.

## Implemented in PREMIUM-07F

- Changed the Monthly plan tagline on the authenticated Premium screen to use the app accent color instead of muted text.
- Preserved the Annual plan's premium gold Recommended emphasis, keeping Monthly and Annual visually balanced while making Monthly feel like a proper Premium option.

## Implemented in PREMIUM-08A

- Moved backend billing entitlement payload constants into `functions/billingEntitlements.js` so the Stripe webhook sync path and backend tests use one local entitlement contract source.
- Aligned backend free and Premium entitlement keys with the frontend feature catalog, including `charts`, `autoLog`, and `simulator`.
- Kept `historyAdjustment` available for free and Premium users in both frontend plan defaults and backend entitlement payloads.
- Added a frontend/domain cross-boundary test that compares backend billing entitlement keys and values against `src/domain/features.js` plan defaults.
- Brightened the shared Premium token to neon gold for stronger premium lock/crown/button visibility.

## Implemented in PREMIUM-08B

- Added template store mutation guards for free-plan saved-template creation and weekly edit/delete management limits.
- Kept favorite toggles outside the weekly management counter so lightweight organization remains unchanged.
- Moved free edit/delete usage consumption into the template store mutation boundary so direct calls and UI flows share the same guard.
- Updated the public Pricing page to show the approved 14-day trial, `$3.99/month`, and `$29.99/year`.
- Changed smaller public pricing viewports to a compact horizontal carousel while keeping larger viewports side by side.

## Implemented in PREMIUM-08C

- Removed the embossed gradient from the shared `premium` Button variant.
- Kept Premium CTAs inside the shared Button system with the same base height, padding, radius, and interaction model as normal app buttons.
- Added flat Premium hover/pressed states in `src/components/ui/Button.module.css` instead of screen-specific Premium CTA overrides.
- Removed Premium screen local `premiumButton` class usage so Premium popup, Annual checkout, and trial CTA share the same Button variant behavior.

## Implemented in PREMIUM-08D

- Consolidated the Premium popup `Maybe Later` action and Monthly checkout action into the existing shared `secondary` Button family.
- Replaced active `accentOutline` usage with the configurable `accentBorderOnInteraction` Button prop so accent-border hover/focus/press behavior is reusable without creating another button variant.
- Kept Premium CTAs on the shared `premium` Button variant, preserving one shared button system for normal CTA, Premium CTA, and dismissive/secondary actions.

## Implemented in PREMIUM-08E

- Extended the shared Button primitive with explicit `size` and `shape` props for standard, large/pill, compact, and toast-sized rectangle buttons.
- Kept Premium CTA, normal CTA, secondary/dismissive, and accent-border secondary behavior inside the shared Button component.
- Migrated onboarding bottom actions, toast action/dismiss controls, Quick Log/Meals inline Add sizing, and auto-log duration mode controls onto the shared Button primitive.
- Preserved existing business behavior and only removed local rectangle-button sizing/styling where it duplicated the shared primitive.

## Current premium architecture map

- Feature definitions and upgrade copy live in `src/domain/features.js`.
- Subscription normalization and entitlement decisions live in `src/domain/subscription.js`.
- Billing state and selector hooks live in `src/stores/billingStore.*`.
- Premium prompt UI is rendered once at app-shell level by `PremiumPromptProvider`.
- Screen/components request premium prompts through `usePremiumPrompt(source)`.
- Shared locked-feature UI lives in `PremiumFeatureGate`.
- Direct screen access to the Projection Simulator is protected by `PremiumFeatureGate`.
- Projection PDF export uses the shared export gate and premium prompt.
- Insights uses 1W as the free range and routes longer ranges through the shared premium prompt.
- Locked menu and button surfaces use the shared golden padlock visual language.
- Stripe checkout return handling lives in `useStripeSuccessPoller` and routes user-facing billing status through `feedbackToastMaster`.

## Current remaining audit status

- No high-severity premium or ads findings remain from the verified PREMIUM/ADS follow-up pass.
- Future billing presentation work should remain copy/presentation only unless Stripe product rules are explicitly approved for change.
- Future ad placement work must preserve the current product decision: one compact ad only on Today, History, Quick Log, Insights, and Meals.

## Guardrails preserved

- No package dependency versions were changed.
- `package-lock.json` was not intentionally modified.
- Firebase rules/data contract were not changed.
- Stripe product/price IDs were not changed. Billing product rules were updated only for the approved 14-day trial, monthly, and annual plan structure.
- Simulator math, macro calculations, food logging, Quick Log, Meals/templates business logic, onboarding, PWA/service-worker behavior, top nav, bottom nav, and toast visuals were not changed.

## Implemented in PREMIUM-08F

- Made authenticated Premium pricing cards more compact while preserving side-by-side Monthly and Annual presentation.
- Changed the Annual label from `Recommended` to the value-focused `Save 37%` label.
- Kept Monthly and Annual labels as proper text labels instead of pill badges, with consistent reserved label space for balanced card reading.
- Removed public Pricing page pill-style `Free`, `Premium`, and `Most value` badges and replaced them with proper plan labels.
- Reduced public Pricing card spacing and price sizing so the side-by-side comparison feels balanced and compact while retaining the smaller-viewport carousel.

## Implemented in PREMIUM-08G

- Rebalanced the public Pricing comparison so Free and Premium cards use the same row order and compact internal structure.
- Moved Free `$0` into a compact price box, matching the Premium monthly/annual price-box pattern and removing the prior section imbalance.
- Restored Annual to `Recommended` and kept Monthly `Flexible` muted to match section-description tone.
- Kept icon/title labels inline (`CircleCheckBig Free` and `Crown Premium`) instead of stacking labels under icons.
- Preserved the smaller-viewport public pricing carousel while keeping Premium monthly and annual prices side by side.

## Implemented in ADS-01 / PREMIUM-09

- Changed `AdSlot` to use the shared premium gate state for `adFree` instead of a raw boolean entitlement check.
- Prevented ad slots from rendering while billing/ad-free entitlement is still pending so Premium users do not see a temporary ad flash during restore.
- Reworked ad slot layout containment so each placement reserves a fixed, clipped box and live AdSense content cannot expand the page layout.
- Replaced the dashed placeholder surface with the app's shared subtle background hierarchy.
- Constrained AdSense `ins` and injected iframe dimensions to the configured slot box.

## Current ads architecture map

- Ad placement configuration lives in `src/lib/config/adsConfig.js`.
- Ad rendering lives in `src/components/ads/AdSlot.jsx`.
- AdSense script/loading helpers live in `src/lib/ads/adsense.js`.
- Marketing consent is read through `useConsentPreferences` before any ad slot renders.
- Premium ad-free protection uses `usePremiumGateState(featureKeys.adFree)` and does not render ad slots while entitlement is pending.
- Each ad placement reserves a fixed layout box from its configured min/max height and clips provider content inside that box.

## Implemented in ADS-02

- Tuned all enabled authenticated web ad placements to the compact fixed 84px reserved slot.
- Kept Today, History, Quick Log, Insights, and Meals ads behind marketing consent and the Premium ad-free gate.
- Added screen metadata to ad placement config so rendered slots can be inspected through `data-ad-placement` and screen-specific sponsored labels.
- Forced live AdSense display requests to the horizontal, non-full-width-responsive mode for these compact placements so provider content stays inside the reserved app layout box.
- Added placement contract tests to prevent future drift back to oversized or premium-gate-bypassing ad slots.

## Current ads placement map after ADS-02

- `dashboardMain` renders on Today after guidance and before meal cards; compact 84px fixed slot.
- `historyMain` renders after the history results card; compact 84px fixed slot.
- `quickLogAfterSticky` renders below the Quick Log sticky search/filter/add header; compact 84px fixed slot.
- `templatesMain` renders after the Meals overview card and before the template library; compact 84px fixed slot.

## ADS-02 guardrails preserved

- No ad provider, publisher id, or slot id changes were made.
- No ads were added to new screens.
- No billing, Stripe, Firebase, package, simulator, food logging, onboarding, nav, PWA, or toast behavior changed.

## Implemented in ADS-03

- Added staging/local-only ad QA helpers at `window.fitmacrosQa.ads` so ad visibility issues can be diagnosed without changing production ad behavior.
- Added QA helper methods for ad status inspection, placeholder preview, consent bypass, Premium gate bypass, marketing consent toggling, live-ad mode restore, and QA reset.
- Updated `AdSlot` to support QA placeholder preview while preserving the normal consent and Premium ad-free gates in production runtime.
- Improved Premium prompt feature copy so upgrade prompts explain clear user value instead of repeating plain feature descriptions.
- Changed the Premium prompt confirmation action to `View Plans` and kept navigation to the Premium tab unchanged.
- Strengthened the Premium modal centering wrapper for larger viewports so the prompt stays centered in the viewport.

## ADS-03 QA helper map

Available only in local/dev/staging environments:

```js
window.fitmacrosQa.ads.status();
window.fitmacrosQa.ads.previewPlaceholders();
window.fitmacrosQa.ads.forcePlaceholders();
window.fitmacrosQa.ads.useLiveAds();
window.fitmacrosQa.ads.bypassConsent(true);
window.fitmacrosQa.ads.bypassPremiumGate(true);
window.fitmacrosQa.ads.enableMarketingConsent();
window.fitmacrosQa.ads.disableMarketingConsent();
window.fitmacrosQa.ads.reset();
```

Normal runtime behavior remains unchanged: ads require marketing consent, stay hidden while Premium ad-free entitlement is pending, and do not render for ad-free Premium users.

## Implemented in ADS-04

- Corrected authenticated ad placement order so ad slots now appear as the second content element on Today, History, Quick Log, Insights, and Meals.
- Added the missing `insightsMain` placement and test coverage so Insights is included in the authenticated ad placement contract.
- Kept all authenticated placements compact at the existing 84px layout-safe height.
- Added staging/local default placeholder preview so ad placement QA is visible immediately in development/staging without requiring live AdSense fills or marketing-consent setup.
- Preserved production consent and Premium ad-free protections: live ads still require marketing consent, Premium/ad-free users do not see ads, and ad slots stay hidden while ad-free entitlement is pending unless an explicit QA bypass is enabled.
- Strengthened Premium prompt copy so feature-lock modals sell the broader Premium value proposition instead of repeating weak feature-only descriptions.
- Changed the Premium modal confirmation action to route users to the Premium page, where backend checkout intent decides trial vs paid-only eligibility.

## Current ads placement map after ADS-04

- `dashboardMain` renders on Today immediately after the hero summary card.
- `historyMain` renders on History immediately after the range toolbar region and before the history hero/results content.
- `quickLogAfterSticky` renders on Quick Log immediately after the sticky search/filter/add header.
- `insightsMain` renders on Insights immediately after the range toolbar region and before Insights content.
- `templatesMain` renders on Meals immediately after the sticky search/filter/add header and before the overview/template content.

## Implemented in ADS-05

- Finalized one ad slot per primary authenticated screen based on the product rule: show the screen's primary value first, then place the ad after that first meaningful content block.
- Left Today as `hero summary -> ad -> guidance -> meals`.
- Moved History to `range toolbar -> history hero/card -> ad -> overview/logs`.
- Moved Quick Log to `search/filter/add -> Recent -> ad -> Favorites/Curated/Templates`.
- Moved Insights to `range toolbar -> Highlights -> ad -> Trends/Smart insights`.
- Moved Meals to `search/filter/add -> Overview -> ad -> Templates`.
- Preserved compact 84px layout-safe ad slots and existing staging/local placeholder preview behavior from ADS-04.

## Current ads placement map after ADS-05

- `dashboardMain` renders on Today after the hero summary card.
- `historyMain` renders on History after the History hero/card.
- `quickLogAfterSticky` renders on Quick Log after the Recent section.
- `insightsMain` renders on Insights after the Highlights section.
- `templatesMain` renders on Meals after the Overview card.

## ADS-05 guardrails preserved

- One ad per approved primary authenticated screen remains the product rule: Today, History, Quick Log, Insights, and Meals only.
- No end-of-page ads were added.
- No new ad placements were added.
- No ad provider, publisher id, or slot id changes were made.
- No billing, Stripe, Firebase, package, simulator, food logging, onboarding, nav, PWA, or toast behavior changed.

## Implemented in PREMIUM-ADS-10

- Added a store-level Auto-log mutation guard so free users cannot bypass the UI by directly creating or updating templates with `recurringLog.enabled: true`.
- Kept favorite toggles outside the Auto-log guard because they do not intentionally change Auto-log setup.
- Removed the Profile ad placement from `adsConfig` and from `ProfileScreen`, leaving ads only on Today, History, Quick Log, Insights, and Meals.
- Kept the five approved placements compact, consent-gated, and protected by the Premium ad-free gate.
- Updated subscription presentation labels for trialing, billing-attention, canceled, and incomplete Premium states without changing billing rules.
- Replaced the remaining internal-sounding public Pricing FAQ/CTA copy with customer-facing wording.
- Allowed sanitized checkout and subscription-settings errors to surface through the existing feedback toast contract instead of collapsing them to a generic action failure.

## Current ads placement map after PREMIUM-ADS-10

- `dashboardMain` renders on Today after the hero summary card.
- `historyMain` renders on History after the History hero/card.
- `quickLogAfterSticky` renders on Quick Log after the Recent section.
- `insightsMain` renders on Insights after the Highlights section.
- `templatesMain` renders on Meals after the Overview card.
- No Profile ad placement remains enabled or rendered.
- No end-of-page ads were added.

## PREMIUM-ADS-10 guardrails preserved

- No package dependency versions were changed.
- `package-lock.json` was not intentionally modified.
- Firebase rules/data contract were not changed.
- Stripe product/price IDs and billing product rules were not changed.
- Analytics event semantics were not changed.
- Simulator math, macro calculations, food logging, Quick Log behavior, onboarding logic, profile baseline behavior, PWA/service-worker behavior, top nav, bottom nav, and toast visual design were not changed.

## PREMIUM-GATE-EXPIRY-01 — Expiry-aware Premium gating hardening

- Added expiry-aware Paddle entitlement validation so verified Premium access is only granted while the stored billing access window is still active.
- Frontend Premium feature gates now downgrade stale backend entitlements after `currentPeriodEnd` / `trialEndsAt` passes instead of trusting `active: true` alone.
- Backend Premium checks now share the same expiry-aware rules for Admin metrics, Auto-log eligibility, and account deletion active-subscription blocking.
- Added a scheduled Premium entitlement expiry sweep to downgrade stale active Paddle entitlement documents to free when billing end timestamps have passed.
- Added a defensive Premium re-check inside scheduled Auto-log execution so stale due schedules cannot create new server-owned Auto-log entries after Premium access expires.
- Added Firestore composite indexes for the scheduled expiry sweep over active entitlement docs by `currentPeriodEnd` and `trialEndsAt`.
- Preserved paid access until the exact stored period/trial end timestamp and preserved the existing past-due grace policy.
- No checkout UI, Paddle pricing, manual food logging, Admin UI layout, account deletion UI, email templates, or general navigation behavior was changed.
