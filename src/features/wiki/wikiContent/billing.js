export const billingArticle = {
  id: 'billing',
  title: 'Billing',
  category: 'Billing',
  summary: 'Current Premium access architecture across Paddle web checkout, RevenueCat React Native purchase/restore, and the shared Firebase entitlement read path.',
  keywords: ['billing', 'premium', 'paddle', 'revenuecat', 'entitlement', 'restore purchases'],
  sections: [
    {
      id: 'provider-split',
      title: 'Provider Split',
      body: [
        {
          type: 'paragraph',
          text: 'fitmacros separates checkout provider from entitlement source. Web/PWA checkout stays with Paddle. Native iOS/Android purchase and restore use the RevenueCat React Native SDK. The durable app-wide unlock is read from the Firebase entitlement document, and both Paddle and RevenueCat are now expected to sync to that backend entitlement path instead of letting UI purchase results permanently grant access by themselves.',
        },
        {
          type: 'table',
          columns: ['Runtime', 'Checkout provider', 'Entitlement source', 'Current boundary'],
          rows: [
            ['Browser / PWA', 'Paddle', 'users/{uid}/entitlements/premium', 'Paddle checkout and portal are allowed outside native runtime.'],
            ['Expo iOS / Android', 'RevenueCat React Native', 'users/{uid}/entitlements/premium', 'Paddle checkout/portal are blocked; RevenueCat uses the signed-in Firebase UID as App User ID, and durable entitlement changes are owned by the RevenueCat webhook in Firebase Functions.'],
          ],
        },
      ],
    },
    {
      id: 'runtime-policy',
      title: 'Runtime Policy',
      body: [
        {
          type: 'paragraph',
          text: 'The billing runtime policy determines whether the current runtime can use Paddle checkout, Paddle portal, or native RevenueCat purchase flows. This prevents native builds from opening web checkout flows that would violate app-store expectations.',
        },
        {
          type: 'code',
          text: 'src/lib/billing/billingRuntime.js → getBillingRuntimePolicy()\nwebBillingProvider: paddle\nnativeBillingProvider: revenuecat\nentitlementProvider: firebase_firestore',
        },
      ],
    },
    {
      id: 'revenuecat-config',
      title: 'RevenueCat Config',
      body: [
        {
          type: 'paragraph',
          text: 'The RevenueCat public config helper reads environment-backed public SDK/config values and applies the approved offering/package/product defaults. Development/preview may use RevenueCat Test Store when configured. Production blocks Test Store fallback and requires the platform-specific iOS or Android public SDK key, failing closed when configuration is incomplete.',
        },
        {
          type: 'table',
          columns: ['Config value', 'Current default / expectation'],
          rows: [
            ['Offering', 'default'],
            ['Entitlement', 'premium'],
            ['Monthly package', '$rc_monthly'],
            ['Annual package', '$rc_annual'],
            ['Monthly product', 'fitmacros_premium_monthly'],
            ['Annual product', 'fitmacros_premium_annual'],
            ['Test Store key', 'Allowed only outside the production app variant when configured.'],
            ['Platform keys', 'Production requires the iOS or Android RevenueCat public SDK key.'],
          ],
        },
      ],
    },
    {
      id: 'native-revenuecat-flow',
      title: 'Native RevenueCat Flow',
      body: [
        {
          type: 'paragraph',
          text: 'The native billing adapter uses react-native-purchases. NativeProductRuntime configures RevenueCat with the signed-in Firebase UID, the Premium native screen loads the exact default offering and expected monthly/annual packages/products, and purchase/restore operations stay inside the native store flow. Android MainActivity launch mode is persisted through an Expo CNG plugin rather than committed generated native source.',
        },
        {
          type: 'note',
          title: 'Immediate result versus durable access',
          text: 'RevenueCat CustomerInfo can be used for immediate purchase/restore feedback, but it is not the durable fitmacros entitlement. The UI refreshes the existing Firebase billing snapshot and waits for users/{uid}/entitlements/premium to become authoritative through the RevenueCat webhook.',
        },
      ],
    },
    {
      id: 'entitlement-read-path',
      title: 'Entitlement Read Path',
      body: [
        {
          type: 'paragraph',
          text: 'Premium access is normalized from users/{uid}/entitlements/premium. The billing repository reads the document, normalizes active/status/plan/provider fields for Paddle and RevenueCat, and the billing store interprets that state for feature gating. This is why checkout UI and feature access must remain separated.',
        },
        {
          type: 'note',
          title: 'Do Not Bypass This',
          text: 'A successful native purchase button result should not permanently unlock the app by itself. Durable RevenueCat access must flow through functions/index.js → revenueCatWebhook → users/{uid}/entitlements/premium so web, PWA, iOS, and Android stay consistent for the same account. Backend entitlement resolution now treats Paddle and RevenueCat as active providers and ignores inactive cross-provider downgrades when another provider still has active access.',
        },
      ],
    },

    {
      id: 'premium-gating-and-free-limits',
      title: 'Premium Gating & Free Limits',
      body: [
        {
          type: 'paragraph',
          text: 'Premium gates are defined centrally in src/domain/features.js and consumed through src/domain/subscription.js plus src/stores/billingStore.selectors.js. Screens should ask for feature access through selectors/hooks such as useFeatureAccess(), useFeatureAllowed(), usePremiumGateState(), useUsageLimit(), or useUsageState() instead of hardcoding plan checks in UI code.',
        },
        {
          type: 'table',
          columns: ['Feature key / quota', 'Free behavior', 'Premium behavior', 'Primary callers'],
          rows: [
            ['advancedInsights', 'Locked by default.', 'Unlocked through premium entitlement.', 'Future deeper guidance surfaces.'],
            ['charts', 'Insights range toolbar allows 1W only; 1M, 3M, 6M, 1Y, and custom range show premium locks.', 'Full range controls unlock.', 'src/features/insights/components/InsightsRangeToolbar.jsx'],
            ['unlimitedHistory', 'Backend history reads are limited to the most recent 7 days for free users.', 'Unlimited history access through server entitlement resolution.', 'src/lib/firebase/dailyLogRepo.js → functions/index.js listDailyLogSummariesPage'],
            ['historyAdjustment', 'Daily-log adjustments/deletes are limited to 10 per week by server-side usage quota.', 'Unlimited because backend premium limit is Infinity.', 'src/lib/firebase/dailyLogRepo.js → functions/index.js upsertDailyAdjustment/deleteDailyEntry'],
            ['unlimitedTemplates', 'Saved template library is limited to 10 templates and server creation is enforced by Firebase Functions.', 'Unlimited saved templates.', 'src/lib/firebase/templateRepo.js → functions/index.js createTemplate'],
            ['template_management quota', 'Template edits/deletes are limited to 10 per week by server-side usage quota.', 'Unlimited because backend premium limit is Infinity.', 'src/lib/firebase/templateRepo.js → functions/index.js updateTemplate/deleteTemplate'],
            ['foodPhotoScan', 'Premium feature key exists; scanner usage is also protected by backend daily quotas.', 'Premium entitlement unlocks feature access where the gate is used.', 'src/domain/features.js plus scanner composers/callers.'],
            ['autoLog', 'Locked.', 'Unlocked.', 'src/features/templates/FoodLibraryScreen.jsx'],
            ['simulator', 'Locked.', 'Unlocked.', 'src/features/projection/ProjectionSimulatorScreen.jsx and More overlay.'],
            ['exports', 'Locked.', 'Unlocked.', 'Projection PDF export button.'],
            ['adFree', 'Ads can render when placement config allows.', 'Ads are hidden when premium adFree access is active.', 'src/components/ads/AdSlot.jsx'],
          ],
        },
        {
          type: 'note',
          title: 'Visual Lock Rule',
          text: 'Locked controls should stay visible, stable, and tappable enough to explain the upgrade path. Lock icons must use the premium accent token, not inherited white text or one-off hardcoded colors.',
        },
      ],
    },
    {
      id: 'display-ads-and-ad-free-boundary',
      title: 'Display Ads & Ad-Free Boundary',
      body: [
        { type: 'paragraph', text: 'The web display-ad layer is intentionally separate from billing and native purchase logic. Manual AdSlot placements are allowed only in approved authenticated content screens for eligible free web users after marketing consent and after the ad-free entitlement has resolved.' },
        { type: 'table', columns: ['Owner', 'Responsibility', 'Boundary'], rows: [
          ['src/lib/config/adsConfig.js', 'Central publisher ID, live kill switch, runtime host rules, placement records, and per-placement slot environment keys.', 'Feature screens must not hardcode publisher IDs or slot IDs.'],
          ['src/lib/ads/adRuntimeGuards.js', 'Blocks live AdSense on localhost, WebContainer/StackBlitz, Vercel previews, staging, and non-production web hosts; native bundles use the native ads adapter and never initialize AdSense. Live web AdSense is limited to fitmacros.app and www.fitmacros.app.', 'Do not duplicate host/native checks inside screens.'],
          ['src/components/ads/AdSlot.jsx', 'Keeps consent and premium/ad-free gates ahead of script loading.', 'No consent, pending entitlement, or ad-free access means no script or ad request.'],
          ['src/lib/ads/adsQaRuntime.js', 'Allows placeholder preview only in dev/local/WebContainer-style environments.', 'QA bypass must not work on production hosts.'],
        ] },
        { type: 'note', title: 'Ad-Free Promise', text: 'Premium/ad-free access must prevent ad shells, placeholders, live scripts, and ad requests. Do not hide ads with CSS after requesting live inventory.' },
        { type: 'note', title: 'Phase 4 release gates', text: 'Live display ads remain controlled by marketing consent, premium/ad-free entitlement restoration, the production hostname allowlist, and the global live flag. npm run ads:release:validate additionally requires an explicit production publisher id and all five placement slot ids whenever VITE_ADSENSE_LIVE_ENABLED is true. public/ads.txt must match the configured publisher. Rewarded ads and AdMob remain separate systems.' },
        { type: 'note', title: 'Current AdSense Review State', text: 'As of 2026-08-25, the Low value content corrective sequence LVC-0 through LVC-7 is complete and a new AdSense review is pending. AdSense shows Review requested / Getting your site ready to show ads with the refreshed request date on 2026-08-25. Ownership remains verified, Policy Center shows No current issues, the current public knowledge layer is 16 substantial guides across 29 indexable canonical routes, VITE_ADSENSE_LIVE_ENABLED remains false, all five placement slot variables remain intentionally unset, and public pages remain ad-free while Google reviews the site.' },
        { type: 'note', title: 'Site-Review Connection Boundary', text: 'The google-adsense-account meta tag is a static ownership signal only. It must not be replaced with a global live adsbygoogle script. Public pages remain ad-free; consent, premium/ad-free entitlement, production-host, preview, staging, WebContainer, and native-shell guards still control all authenticated AdSlot requests.' },
        { type: 'note', title: 'Low-Value Content Review Gate', text: 'The LVC-0 through LVC-6 gate was completed on 2026-08-25: the 29-URL sitemap was accepted with 29 discovered pages, the homepage was indexed, and representative hub, Methodology, cornerstone, Wave A, and Wave B URLs passed Search Console live inspection with priority indexing requested where appropriate. LVC-7 then submitted the new AdSense review. While review is pending, do not submit another review, enable live ads, add public ads, invent slot IDs, mass-publish approval-chasing content, or weaken authentication.' },
        { type: 'note', title: 'LVC-1 Trust Foundation', text: 'Phase LVC-1 adds the shared public trust layer without rewriting the six cornerstone guide bodies: truthful fitmacros publisher and published/updated metadata, source references, curated related reading, Article structured-data dates, About content standards, and a canonical prerendered /methodology page explaining estimate, target-ownership, historical-context, logging-reliability, trend-maturity, and guarded observed-TDEE principles. After frontend deployment the intended indexable public route count is 19; the article count remains six. At the LVC-1 checkpoint, live ads stayed false, slot IDs stayed unset, LVC-2 through LVC-6 were pending, Firebase deploy was not required, and native sync could remain deferred until later native testing.' },
        { type: 'note', title: 'LVC-2 Cornerstone Guide Upgrade', text: 'Phase LVC-2 materially upgrades the same six canonical article URLs rather than adding new pages. Every cornerstone guide now has a direct-answer introduction, concrete worked example, decision framework, common mistakes, a when-not-to-act or uncertainty section, fitmacros-specific reasoning, practical conclusion, and relevant references. Earlier unsupported or overconfident claims are bounded or removed, including a universal week-three behavior threshold, rigid phase durations, and fixed adherence percentages as universal adjustment rules. The intended route count remains 19 and the article count remains six. Frontend/Vercel deployment is required; Firebase is unchanged; native sync remains deferred; live ads stay false; slot IDs stay unset; LVC-3 through LVC-6 remain pending.' },
        { type: 'note', title: 'LVC-3 Wave A Knowledge Expansion', text: 'Phase LVC-3 adds exactly six reviewed decision guides through the existing shared article/trust/SEO architecture: target quality vs execution, incomplete logging and confidence, weight-trend interpretation, manual vs recommended targets, guarded observed TDEE, and historical target context. The six LVC-2 cornerstone URLs remain intact and now link contextually into the new cohort; Features also exposes three relevant guides through semantic article links. The intended post-deploy state is 25 indexable public routes and 12 substantial articles. LVC-4 hub grouping/second-cohort work is not included. Frontend/Vercel deployment is required; Firebase is unchanged; native sync remains deferred; live ads stay false; slot IDs stay unset; LVC-4 through LVC-6 remain pending and AdSense review remains blocked.' },
        { type: 'note', title: 'LVC-4 Wave B and Knowledge Discovery', text: 'Phase LVC-4 adds the four approved Wave B guides and raises the intended post-deploy public knowledge layer to 16 substantial guides across 29 indexable canonical routes. The Articles hub now groups every guide under one of four shared pillars — Targets & metabolism, Execution & adherence, Meals & macros, and Planning & trends — and exposes curated Start here and Decision guides paths without creating thin category URLs. Methodology links to selected applied guides, all articles remain reachable from normal hub HTML, and SEO/prerender validation covers pillar/path integrity plus Wave B routes. Frontend/Vercel deployment is required; Firebase is unchanged; native sync remains deferred; live ads stay false; slot IDs stay unset; LVC-5 and LVC-6 remain pending and AdSense review remains blocked.' },
        { type: 'note', title: 'LVC-5 Content Quality Guardrails', text: 'Phase LVC-5 keeps the 16-guide/29-route content topology unchanged and makes structural quality enforceable. npm run content:validate rejects malformed metadata, dates, sections, source URLs, related links, duplicate slugs/titles/canonicals, sitemap omissions, missing shared prerender-route membership, and missing static Vercel rewrites. seo:validate additionally enforces exactly one canonical and valid JSON-LD document, one matching Article schema per guide, semantic heading order, labeled keyboard-focusable internal links, and meaningful initial article HTML. content:production:validate is the post-deploy crawler check reserved for LVC-6 production verification. No word-count threshold is enforced; editorial usefulness remains human-reviewed. Live ads remain false, slot IDs remain unset, Firebase is unchanged, and AdSense review remains blocked until LVC-6 passes.' },
        { type: 'note', title: 'LVC-6 Production & Indexing Gate', text: 'Phase LVC-6 is complete. The fitmacros_adsense_lvc6_production_indexing_gate repository is the state confirmed live in Vercel Production; it preserves the repository crawler/content/SEO validators without relying on a separate GitHub Actions LVC-6 workflow. On 2026-08-25 the fitmacros.app Search Console Domain property was verified, sitemap.xml processed successfully with 29 discovered pages, the homepage was indexed, and representative Articles, Methodology, cornerstone, Wave A, and Wave B pages passed live inspection; priority indexing was requested for the relevant changed/new pages. The remaining URLs should mature naturally through the sitemap and internal links; do not require manual processing of every page.' },
        { type: 'note', title: 'LVC-7 AdSense Review Pending', text: 'Phase LVC-7 is complete as a resubmission phase. Before review, ownership remained verified, ads.txt and the google-adsense-account publisher identity matched ca-pub-1133564146278621, and AdSense Policy Center showed No current issues. A new AdSense review was submitted on 2026-08-25 and the refreshed AdSense UI confirmed the current request date with Review requested / Getting your site ready to show ads. During review keep VITE_ADSENSE_LIVE_ENABLED=false, keep all five slot IDs unset, keep public pages ad-free, and avoid approval-chasing content or SEO changes. If rejected again, capture the exact new reason before implementation; if Ready, follow the gradual post-approval activation plan.' },
        { type: 'table', columns: ['After AdSense says Ready', 'Why it matters'], rows: [
          ['Create one manual Display ad unit per placement and copy real numeric slot IDs into Vercel Production.', 'The current implementation intentionally does not use the old shared slot ID or placeholder slot values.'],
          ['Enable only one low-risk placement first, preferably insightsMain.', 'This limits UX, accidental-click, and policy risk while fill and layout are verified.'],
          ['Create a non-admin free crawler/demo account with fake data if AdSense needs authenticated-page crawler access.', 'Current placements are inside authenticated screens, so Google may need a safe login path after approval.'],
          ['Rollback by setting VITE_ADSENSE_LIVE_ENABLED=false and redeploying.', 'The global live kill switch should stop all live AdSense script requests.'],
        ] },
      ],
    },
    {
      id: 'scanner-usage-limits',
      title: 'Scanner Usage Limits',
      body: [
        {
          type: 'paragraph',
          text: 'Scanner usage is protected by Cloud Functions usage quotas in functions/index.js and read from the frontend through scanner API helpers. The frontend scanner composers own camera lifecycle and result UI; the backend owns quota enforcement and scanner provider calls.',
        },
        {
          type: 'table',
          columns: ['Quota type', 'Default free limit', 'Default premium limit', 'Signup bonus', 'Reset period'],
          rows: [
            ['food_photo / Meal Scan', '3 per day', '30 per day', '10', 'Daily UTC reset'],
            ['barcode / Barcode Scan', '5 per day', '50 per day', '25', 'Daily UTC reset'],
            ['voice_log / Voice Log', '3 per day', '30 per day', '10', 'Daily UTC reset'],
            ['meal_photo_edit_change', '10 per day', '30 per day', 'None', 'Daily UTC reset'],
            ['profile_photo_change', '3 per day', '10 per day', 'None', 'Daily UTC reset'],
          ],
        },
        {
          type: 'paragraph',
          text: 'Environment variables can override the defaults: FOOD_SCAN_FREE_DAILY_LIMIT, FOOD_SCAN_PREMIUM_DAILY_LIMIT, FOOD_SCAN_SIGNUP_BONUS, BARCODE_SCAN_FREE_DAILY_LIMIT, BARCODE_SCAN_PREMIUM_DAILY_LIMIT, BARCODE_SCAN_SIGNUP_BONUS, VOICE_LOG_FREE_DAILY_LIMIT, VOICE_LOG_PREMIUM_DAILY_LIMIT, and VOICE_LOG_SIGNUP_BONUS.',
        },
      ],
    },
  ],
};
