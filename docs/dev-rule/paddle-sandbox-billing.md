# Public landing asset polish note — PUBLIC-36

The landing page now neutralizes the active Hero WebP floor glow at the asset level to better match the cleaned Premium background assets. The Log/Learn/Adjust phone mockup asset is also darker, and smaller-viewport Workflow spacing has been widened so copy and image do not feel compressed. Landing CTAs are standardized so Hero CTAs and the Premium `View Plans` button share the same width and height, with mobile Hero order remaining `Explore Features` then `Start Tracking`.

## 2026-06-15 Premium asset cleanup and login field note

The active Premium background WebP assets were cleaned to reduce the bluish/greenish floor glow beneath the phone/mockup. Future Premium image edits should preserve the approved phone/mockup composition but avoid adding or retaining a colored floor glow that makes the Premium band read darker than the hero.

The login email field uses `PublicFormField` with an accessible hidden label and no placeholder. Keep the field visually blank and required so browser-native validation provides the empty-field prompt.

## 2026-06-15 Login provider layout and Premium mask note

The current login UI presents Google and Facebook provider buttons first, then an `or` divider, then an email field followed by `Continue with email`. The email button is UI-ready for the next magic-link phase but does not implement Firebase email-link logic yet.

The Premium image treatment should stay visually consistent with the landing hero: keep the approved phone/mockup image visible with a lighter neutral readability mask, preserving the cooler floor/detail in the asset instead of making the whole section read as a flat dark block.

## 2026-06-15 Shared landing pill correction note

The landing Premium label must use the same shared `LandingPill` component and `.fm-landing-pill` styling used by the Hero and Workflow sections. Do not create a Premium-specific badge, circle, oval, or alternate pill treatment. The Premium content order is fixed as pill, headline, subtext, then `View Plans`, all in one right-side vertical stack while the approved phone/mockup image remains visually anchored on the left.

## 2026-06-15 Public Premium/login UI correction note

The current approved public UI branch keeps the landing Premium phone/mockup image on the left and groups the `Premium` pill, `See the full picture.` headline, `Auto-logging. Full history. Smarter simulations.` copy, and `View Plans` button on the right. The Premium readability overlay is intentionally neutral and lighter than the earlier mobile/tablet mask so the approved image does not look heavily recolored or disconnected.

The login route remains a public/auth UI surface only in this pass. It displays Google, Facebook, and email provider options so the page shape is ready for the upcoming auth-provider implementation, but the actual Facebook and magic-link Firebase logic is intentionally not implemented in this branch. Authenticated app screens, onboarding routing, Firebase business logic, billing, analytics, ads, PWA logic, and Workflow art remain out of scope.

## 2026-06-15 Public support image cleanup note

The earlier Contact/Feedback hero image files documented below were removed from `public/brand` during the public landing/sign-in cleanup because the current source code no longer references them. Treat the historical Contact/Feedback hero notes in this document as prior implementation history, not as current required assets.

Current public brand assets used by the landing page are the viewport-specific landing files only:

```text
public/brand/fitmacros-landing-hero-desktop.webp
public/brand/fitmacros-landing-hero-tablet.webp
public/brand/fitmacros-landing-hero-mobile.webp
public/brand/fitmacros-landing-premium-bg-desktop.webp
public/brand/fitmacros-landing-premium-bg-tablet.webp
public/brand/fitmacros-landing-premium-bg-mobile.webp
public/brand/fitmacros-landing-workflow.webp
```

# Paddle Sandbox Billing Implementation Notes

Source of truth: the latest approved repository package in this session. Older billing planning documents are reference/history only and must not override this implementation.

## Current decision

- Paddle Billing is the only active web/PWA Premium checkout provider for sandbox implementation.
- Legacy card-processor code paths have been removed from the app and Firebase Functions so stale non-Paddle entitlement records do not keep test users premium.
- Paddle is used as Merchant of Record. fitmacros only mirrors subscription status into its own premium entitlement document.

## Product catalog to create in Paddle sandbox

Create these in Paddle sandbox only for now:

- Product: `fitmacros Premium`
- Tax category: SaaS
- Monthly recurring price: `$3.99 / month`
- Annual recurring price: `$29.99 / year`
- Trial period on both prices: `14 days`

Customer-facing copy should remain:

> 14-day free trial. Cancel before the trial ends and you won’t be charged.

## Required frontend env values

These are safe public client values and belong in the Vercel/StackBlitz frontend environment:

```text
VITE_PADDLE_ENV=sandbox
VITE_PADDLE_CLIENT_TOKEN=test_...
VITE_PADDLE_PREMIUM_MONTHLY_PRICE_ID=pri_...
VITE_PADDLE_PREMIUM_ANNUAL_PRICE_ID=pri_...
```

## Required Firebase Functions values

These must not be committed to the repo.

`functions/.env` should contain only non-secret runtime values plus backend-only values that are intentionally loaded as environment variables for the deployed Functions code:

```text
PADDLE_ENV=sandbox
PADDLE_ALLOWED_ORIGINS=https://staging.fitmacros.app,https://fitmacros.app
PADDLE_PREMIUM_MONTHLY_PRICE_ID=pri_...
PADDLE_PREMIUM_ANNUAL_PRICE_ID=pri_...
```

Firebase Secret Manager should hold private secret values:

```text
PADDLE_API_KEY=pdl_sdbx_apikey_...
PADDLE_WEBHOOK_SECRET=<Paddle notification destination secret key>
```

Secret access must stay scoped by function:

- `createPaddleCustomerProfile` and `createPaddlePortalSession` bind only `PADDLE_API_KEY` because they call the Paddle API.
- `paddleWebhook` binds only `PADDLE_WEBHOOK_SECRET` because it verifies signed Paddle webhook payloads.
- Do not read `PADDLE_WEBHOOK_SECRET` from customer or portal functions; Firebase v2 blocks secret access unless the function explicitly lists that secret in its dependency array.

## Required Paddle webhook events

Subscribe the Paddle notification destination to at least:

- `transaction.completed`
- `subscription.created`
- `subscription.trialing`
- `subscription.activated`
- `subscription.updated`
- `subscription.past_due`
- `subscription.paused`
- `subscription.resumed`
- `subscription.canceled`

Webhook destination URL:

```text
https://<region>-<firebase-project-id>.cloudfunctions.net/paddleWebhook
```

## Architecture

- `src/lib/firebase/paddleBilling.js` owns browser-side Paddle.js loading, initialization, checkout opening, customer profile preparation, and customer portal session requests.
- `src/features/premium/PremiumPlansScreen.jsx` owns user-facing Premium plan actions and post-checkout entitlement polling.
- `functions/paddleBillingHelpers.js` owns Paddle environment normalization, webhook signature verification, and subscription payload normalization.
- `functions/index.js` owns secure Firebase Functions entry points for Paddle customer profile, Paddle customer portal, and Paddle webhook processing.
- Existing Premium feature gates continue reading `users/{uid}/entitlements/premium` through the billing store.

## No rollback rules

- Do not remove the approved onboarding input variant.
- Do not revert the shared input system.
- Do not revert Profile display-value standardization.
- Do not hardcode Paddle API keys, webhook secrets, client tokens, or price IDs.
- Do not move entitlement decisions into UI. Webhook-backed entitlement remains the verified source of Premium access.

## 2026-06-11 provider hardening update

The Paddle customer-profile function now reuses an existing Paddle customer by email before trying to create a new customer. This prevents repeated checkout attempts from failing when the signed-in email already exists in Paddle but `users/{uid}/private/billing_profile` does not yet contain a `paddleCustomerId`.

Paddle customer creation does not send a `name` field. fitmacros must not use the Google account `displayName` as a customer-facing alias or billing identity. If an alias is needed in product UI, use the fitmacros-collected profile alias/preferred name only.

Public Contact/Feedback submissions now share the same origin-protection fallback as billing:

```text
PUBLIC_ALLOWED_ORIGINS=https://staging.fitmacros.app,https://fitmacros.app
PUBLIC_ALLOWED_ORIGIN_PATTERNS=http://localhost:*,http://127.0.0.1:*
```

If `PUBLIC_ALLOWED_ORIGINS` is not set, the Functions code falls back to `PADDLE_ALLOWED_ORIGINS` so staging does not fail with a missing public origin policy after billing-only env setup.

Resend remains the only email provider for Contact, Feedback, and onboarding welcome email delivery. The welcome email is triggered after onboarding completion through the `sendWelcomeEmail` function, records `welcomeEmailStatus`, `welcomeEmailSentAt`, `welcomeEmailLastAttemptAt`, and `welcomeEmailError` where applicable, and is intentionally non-blocking for onboarding completion.

Turnstile remains the bot-protection provider for public Contact and Feedback submissions. The frontend must render a visible protection shell and send the token to the backend. The backend must bind and read only `TURNSTILE_SECRET_KEY` for Contact/Feedback verification.

## 2026-06-11 runtime hotfix note

The Vercel app CSP must allow every browser-loaded provider host used by this integration layer:

```text
script-src: https://cdn.paddle.com https://challenges.cloudflare.com
connect-src: https://*.cloudfunctions.net https://*.run.app https://api.paddle.com https://sandbox-api.paddle.com https://*.paddle.com https://challenges.cloudflare.com
frame-src: https://checkout.paddle.com https://sandbox-checkout.paddle.com https://*.paddle.com https://challenges.cloudflare.com
```

Turnstile will fail to render if `https://challenges.cloudflare.com` is missing from the app CSP. Firebase Functions 2nd Gen HTTP calls may fail from the browser if Cloud Run redirect targets are blocked, so `https://*.run.app` must stay in `connect-src`.

Public submission Functions now read `PUBLIC_SUBMISSION_ALLOWED_ORIGINS` and `PUBLIC_SUBMISSION_ALLOWED_ORIGIN_PATTERNS` first, then fall back to the older public-origin variables and `PADDLE_ALLOWED_ORIGINS`. The preferred runtime keys are:

```text
PUBLIC_SUBMISSION_ALLOWED_ORIGINS=https://staging.fitmacros.app,https://fitmacros.app
PUBLIC_SUBMISSION_ALLOWED_ORIGIN_PATTERNS=http://localhost:*,http://127.0.0.1:*
```

Welcome email retries must remain possible after a failed Resend attempt. `welcomeEmailStatus: sent` and `welcomeEmailSentAt` are the duplicate-prevention markers; `welcomeEmailStatus: failed` is a retryable state.

## 2026-06-11 Paddle stylesheet CSP correction

Paddle.js loads checkout styling from Paddle CDN stylesheet hosts during runtime. The deployed Vercel CSP must allow these hosts in `style-src` and `style-src-elem`; otherwise checkout can get past the backend customer-profile function but fail in the browser while trying to load Paddle CSS.

Required app CSP additions:

```text
style-src: https://cdn.paddle.com https://sandbox-cdn.paddle.com
style-src-elem: https://cdn.paddle.com https://sandbox-cdn.paddle.com
```

This is a frontend/Vercel configuration requirement. It does not require a Firebase Functions redeploy unless backend Function code or secrets also changed.


### PROVIDER-04 note — checkout customer payload

Paddle Checkout must receive either an existing `customer.id` or customer details such as `email`, but not both in the same checkout payload. When `createPaddleCustomerProfile` returns a Paddle customer ID, the frontend checkout payload now sends `{ customer: { id } }` only. Email is used only as a fallback when no customer ID exists.


## 2026-06-11 email template and attachment hardening

Contact, Feedback, and onboarding welcome emails are now sent with branded HTML bodies plus plain-text fallbacks. The HTML rendering is handled server-side in Firebase Functions so private provider keys remain backend-only and email presentation stays centralized with Resend delivery.

Welcome emails BCC the configured support inbox (`RESEND_TO_EMAIL`) to provide quick operational visibility that onboarding-triggered email delivery fired. Contact and Feedback submissions still send directly to the support inbox and use the submitted email as `reply_to`.

Public Contact/Feedback attachments are intentionally limited to a small support-safe set:

```text
PNG, JPG, WEBP, PDF, TXT
```

The frontend file picker advertises only those supported types and the backend enforces the same allowlist. Unsupported files such as `.md`, `.csv`, `.docx`, `.json`, `.log`, and `.zip` should be rejected with a clear user-facing error rather than producing a generic unreadable attachment failure.


## 2026-06-11 transactional email shell and attachment preparation correction

Contact, Feedback, and welcome email HTML must use the shared restrained transactional shell:

```text
Dark header with centered actual fitmacros brand mark + wordmark
Centered max-width white body content
Dark footer with: © 2026 fitmacros. All Rights Reserved.
```

Email bodies should be professional and lightweight, not marketing-style pages. Do not add a full bordered outer card around the whole email. Keep text left-aligned inside the centered content column. Use the dark theme main background (`#1d1d1f`) for header/footer and the default fitmacros accent (`#00e676`) only for important details such as the short title accent or the welcome CTA. The email wordmark and headings should use app-like bold/semibold weights, not extra-heavy display weights.

Welcome emails must not encourage replies. Support routing should point users to Contact or Feedback inside fitmacros. The `Open fitmacros` CTA should link to the configured app origin without showing a raw URL below the button.

Contact/Feedback attachment handling must read supported files immediately on selection and store base64-backed draft objects for submission. The frontend should not depend on raw browser/mobile `File` handles remaining readable later at submit time. Supported files should continue to be attached as real Resend email attachments; the HTML body should only list attachment filenames and sizes for visibility.


## 2026-06-11 Gmail-safe transactional email logo

Transactional emails must use the public PNG app icon from the app's public folder for the header logo:

```text
/icons/fitmacros-icon-192.png
```

Do not rely on inline SVG, CSS-shaped bars, gradients, or complex logo markup inside email HTML. Outlook may render those, but Gmail mobile can strip or ignore them. The approved email layout should stay unchanged: dark header/footer, seamless white body, centered content column, neon green accent, and restrained app-like typography.

The logo URL should be generated from the configured app origin (`FITMACROS_APP_URL` preferred) so staging email uses the staging asset and production email uses the production asset.

## 2026-06-11 Turnstile Phase 1 UX and Contact/Feedback form refresh

Phase 1 of the provider audit remediation is intentionally frontend-first. Public Contact and Feedback forms must use invisible, submit-triggered Turnstile. Render the widget in deferred invisible mode:

```text
execution: execute
appearance: execute
```

The form validates user input first, prepares attachments, then calls the Turnstile execute path during submit and sends the returned token to Firebase Functions immediately. The user should not see a checkbox, verified badge, or bot-protection panel during normal form use. If Turnstile fails, show a short form-level retry error. Backend Siteverify remains mandatory.

Contact and Feedback submissions must never use a Google account `displayName` as a user-facing alias. The only allowed signed-in name source for these public submissions is the fitmacros-collected `preferredName`; when it is missing, use the signed-in email as the fallback.

The Contact/Feedback screen refresh is scoped to shared public form primitives. Keep the centered max-width app-card shell, app typography tokens, and responsive containment. Forms should be concise and use this order:

```text
Name
Email
Category
Message
Attachment
Submit
```

Avoid long explanatory page sections on Contact/Feedback. The form should feel modern and close to the authenticated app design rather than like a newspaper or magazine page.

Attachment limits are enforced consistently in frontend and Functions:

```text
Allowed: PNG, JPG, WEBP, PDF, TXT
Count: up to 3 files
Per file: 5 MB
Total: 10 MB
```

The delivery ZIP now includes non-secret runtime files:

```text
.env
.env.development
functions/.env
```

Private provider values must still stay out of the ZIP and remain in Firebase/Vercel secrets:

```text
PADDLE_API_KEY
PADDLE_WEBHOOK_SECRET
RESEND_API_KEY
TURNSTILE_SECRET_KEY
```



## Provider Phase 2 hardening — 2026-06-11

Implemented against `fitmacros_gmail_logo_invisible_turnstile_contact_feedback_final_repo.zip` as the latest source of truth.

### Turnstile
- Siteverify now fails closed unless Cloudflare returns `success: true`, the exact expected action, and a hostname in the configured/derived allowlist.
- `functions/.env` now includes `TURNSTILE_ALLOWED_HOSTNAMES=staging.fitmacros.app,fitmacros.app,localhost,127.0.0.1`.
- The hostname allowlist is also derived from `PUBLIC_SUBMISSION_ALLOWED_ORIGINS` and local development origin patterns.

### Paddle
- Browser billing endpoints now fail closed when `PADDLE_ALLOWED_ORIGINS` is missing or the request has no valid allowlisted Origin.
- Billing CORS no longer echoes arbitrary request origins before the allowlist check. Accepted origins are echoed only after validation.
- Webhooks remain separate from browser-origin checks because Paddle webhook signature validation is the security boundary there.

### Resend
- Contact and Feedback support notifications now parse and return the Resend email id.
- Contact and Feedback user confirmation emails are sent after the internal support notification is accepted.
- User confirmations BCC `RESEND_TO_EMAIL`, use the same shared fitmacros transactional shell, and do not include attachments or technical context.
- Email header branding uses a normal `<img>` tag with `/brand/fitmacros-mark-email.png`; it does not use a CSS background image.

### Deploy notes
- Firebase deploy required for `submitContactInquiry`, `submitFeedback`, and `sendWelcomeEmail`.
- Vercel deploy required because `/brand/fitmacros-mark-email.png` is a public frontend asset referenced by the hosted email template URL.


## 2026-06-11 Turnstile option hotfix and Contact/Feedback revamp correction

The public Contact/Feedback Turnstile widget must not pass `size: invisible`. Cloudflare accepts `normal`, `compact`, or `flexible` for `size`; invisible behavior is handled by the widget mode plus deferred execution. The frontend should render with:

```text
execution: execute
appearance: execute
```

The app should keep the widget hidden from the normal form UI and execute it only after validation when the user submits the form. Submit execution must also have a timeout so the button cannot remain stuck on `Checking…` if Cloudflare never returns a token callback.

Contact and Feedback pages now use a concise two-column support layout: left information panel, right form panel, Name/Email/Category/Message/Attachment fields, and a lower-right Submit button. Signed-in name and email fields are auto-populated and locked, with neutral disabled field styling.

## 2026-06-11 final provider readiness pass

Paddle billing resilience is now handled through a signed-in reconciliation endpoint:

```text
syncPaddleBillingState
```

The frontend calls this endpoint after checkout completion before polling the entitlement document. This gives fitmacros a safe recovery path when Paddle subscription webhooks are delayed or arrive out of order. The webhook remains the normal source of truth, but a signed-in user can now trigger a backend sync against Paddle using the stored `paddleCustomerId`.

Past-due access is explicitly treated as a short grace state. `PADDLE_PAST_DUE_GRACE_DAYS` defaults to `14`; during that window, Premium remains active while Paddle dunning can resolve the payment issue. After the grace window, the backend mirrors the subscription as free until Paddle sends an active/trialing/resumed state again.

Checkout customer creation now requires a real verified Firebase auth email. fitmacros must not create Paddle customers with local pseudo-email addresses such as `uid@users.fitmacros.local`.

The frontend Paddle checkout listener is unregistered if `Paddle.Checkout.open` throws, preventing stale checkout-completed callbacks from firing after a failed open attempt.

Public submission attachments now receive lightweight backend content checks in addition to type, extension, size, and base64 validation:

```text
PNG: PNG signature
JPG/JPEG: JPEG signature
WEBP: RIFF/WEBP signature
PDF: %PDF- signature
TXT: UTF-8/plain-text control check
```

## Provider staging smoke checklist

1. Deploy the same ZIP to Vercel/StackBlitz and Firebase Functions.
2. Submit Contact with no attachment, then with PNG/PDF/JPG.
3. Confirm internal support email, user confirmation email, BCC copy, and Gmail logo rendering.
4. Submit Feedback while signed in and confirm no Google display name is exposed.
5. Open Paddle monthly and annual checkout from staging.
6. Complete sandbox payment and confirm entitlement becomes Premium.
7. If entitlement is delayed, keep the app open and confirm the post-checkout sync path resolves access after Paddle state is available.
8. Open the customer portal from Premium settings.
9. Review Functions logs for `paddle_billing_sync_failed`, `paddle_webhook_processing_failed`, and Resend delivery errors.

## 2026-06-11 Contact/Feedback shared form refinement

Contact and Feedback now share a single form presentation component so future UI changes do not drift between the two submission routes. The shared form uses existing `PublicFormField` controls, which are backed by the same shared text/select/textarea/file input primitives used elsewhere in the app.

The Contact/Feedback information side panel and public support email disclosure were removed. The public Contact route should collect controlled submissions without exposing `hello@fitmacros.app`. Feedback is no longer exposed as a public route or footer link; it remains available for signed-in users from the More menu so account-linked product feedback can be trusted and routed properly.

Turnstile is no longer rendered on page load. The widget is created only when the user submits a valid form, then executed with deferred execution. This keeps the page visually clean and prevents early verification while preserving server-side Siteverify enforcement.

Form-level errors should remain compact helper text in the accent error color. Successful Contact/Feedback submission should use the global toast layer instead of a large inline success card.

## 2026-06-12 Contact/Feedback hero polish and attachment simplification

Contact and Feedback now share the same support form structure with route-specific hero copy and route-specific self-hosted hero backgrounds:

```text
public/brand/fitmacros-contact-hero.webp
public/brand/fitmacros-feedback-hero.webp
```

The hero imagery is derived from actual fitmacros app screenshots and is optimized as WebP so the page feels connected to the authenticated product design instead of a generic contact template.

Approved route copy:

```text
Contact
Let’s connect
For billing, account, partnership, press, or company questions.

Feedback
Help improve fitmacros
Tell us what felt unclear, broken, or worth improving.
```

The Contact/Feedback attachment policy is intentionally basic now:

```text
PDF
JPG / JPEG
PNG
```

Frontend and Firebase Functions validation must stay matched. Do not re-enable WEBP, TXT, DOCX, ZIP, CSV, JSON, LOG, or markdown attachments unless the product explicitly expands support intake requirements.

Turnstile should remain invisible to the user and must not feel like a separate submit step. The frontend may silently prepare a token once required fields are valid, but backend Siteverify remains mandatory.


## 2026-06-12 Contact/Feedback visual correction and quiet Turnstile token flow

The approved Contact and Feedback layout uses a full-width hero image layer with constrained text content and a wide overlapping form card. Do not place the hero image inside a narrow bordered panel. The background image should span the viewport while the copy stays aligned with the app content width.

Approved hero headings use a single highlighted word only:

```text
Contact: Let’s connect
Highlight: connect

Feedback: Help us improve
Highlight: improve
```

The form card remains shared between Contact and Feedback. Route-specific differences should be passed as props: eyebrow, heading, highlighted word, description, form heading, categories, and hero image path.

The category field must use the shared select control and show a dropdown icon. Public form focus states should remain simple: 1px accent border only, no glow, no blurry shadow, and no extra focus halo.

Attachment presentation rules:

```text
Default dashed border: same family as normal field border
Hover/focus dashed border: accent green
No background wash or glow
Upload icon, text, file limits, and selected file chips stay inside the dashed box
Allowed files: PDF, JPG/JPEG, PNG only
```

Turnstile should feel invisible to the user but must remain server-verified. The client should use a quiet managed token flow rather than fragile invisible execute assumptions. The widget is created only when a token is needed, can prepare silently after required fields are valid, and submit should show normal `Sending…` behavior instead of a separate bot-protection step.

## 2026-06-12 Contact/Feedback visible hero asset correction

The Contact and Feedback hero backgrounds must be visibly readable in the browser, not merely present in `public/brand`. The previous generated assets were too close to black after export/overlay, so the page looked like it had no image.

Current self-hosted hero assets:

```text
public/brand/fitmacros-contact-hero.webp
public/brand/fitmacros-feedback-hero.webp
```

These assets should stay based on the approved fitmacros contact/feedback mockup direction: dark premium app/nutrition scene, visible app/dashboard detail, green accent lighting, and enough image texture to remain visible under the dark overlay. The hero image spans the full viewport width while the copy remains constrained to the app content width and the form card overlaps the lower hero area.

Do not replace these with near-black exports or generic stock/gym imagery. If the image appears as a plain black block on mobile or desktop, the asset/overlay combination is considered incomplete even if the file path is technically valid.

## 2026-06-12 Contact/Feedback theme width and Turnstile reliability correction

Contact and Feedback support pages must keep the hero background image full-width, but all readable content and the form card must stay constrained to the app/public content rail. Do not let the form card exceed `--public-content-max-width`; only the background image layer is allowed to span the viewport.

The support form card and fields must remain theme-token based so light and dark themes resolve through the existing palette. Do not hardcode a light or dark form surface for these pages.

Turnstile now uses a quiet managed-token flow. The client creates a real Turnstile widget instance off-screen when a token is needed, rather than relying on fragile invisible execution settings. The server still verifies the token with Siteverify, expected action, and hostname checks. Preview testing can use explicit hostname suffix support through:

```text
TURNSTILE_ALLOWED_HOSTNAME_SUFFIXES=webcontainer.io
```

Keep this configuration non-secret and explicit. Do not remove staging/production exact hostname checks.

## 2026-06-12 Contact/Feedback app-rail cleanup and managed Turnstile stabilization

Contact and Feedback should now follow the actual fitmacros app rail rather than a landing-page image experiment. The hero image idea is paused. The intro section should be compact, left-aligned, and close to the form card. The top navigation bar may span the full viewport, but its contents must remain constrained to `--content-max-width`.

Support form content rules:

```text
Contact: Let’s connect
Highlight: connect
Description: For billing, account, partnership, press, or company questions.

Feedback: Help us improve
Highlight: improve
Description: Tell us what felt unclear, broken, or worth improving.
```

Do not add placeholder noise to labeled fields. Name, Email, Category, and Message should stay blank until there is an actual value. Category must still use the shared select control and icon.

Attachment helper copy is locked to:

```text
PDF, JPG, or PNG • Max 3 Files • Max 10.0 MB
```

The attachment box keeps selected files inside the dashed box. Frontend and backend validation remain limited to PDF, JPG/JPEG, and PNG.

Submit CTAs should keep the `Submit` label while showing an inline spinner/icon during sending. Do not replace the CTA with a plain `Sending…` text-only state.

The public social links are shared through a reusable component so footer and Contact/Feedback links use the same non-lingering touch behavior on mobile. Any future repeated social-link UI should use the shared component rather than reimplementing anchor/icon behavior.

Turnstile now renders a quiet managed widget on mount so a token can be ready before submit. The widget remains visually hidden from users, but it is a real Cloudflare widget instance and the backend Siteverify check remains mandatory. Do not return to invalid invisible size settings or fragile delayed execute-only flows.

## 2026-06-12 Contact/Feedback submit feedback and Turnstile token reliability correction

Contact and Feedback submission errors that are not field-specific should route through the shared toast feedback layer. Inline helper errors are reserved for actual form-specific problems such as a missing required field or invalid attachment.

Submit buttons on Contact and Feedback should keep the CTA label `Submit` and use an inline icon state:

```text
Idle: Submit + send icon
Submitting: Submit + spinner icon
Success/failure: shared toast feedback
```

The Turnstile client should not hide or scale the Cloudflare widget in a way that prevents token completion. Use managed widget rendering with Cloudflare-supported options and keep server-side Siteverify mandatory. The user should not see a separate bot-protection step, but the widget must still be able to complete when Cloudflare needs it.

## 2026-06-12 Contact/Feedback quality validation and confirmation receipt refinement

Contact and Feedback now include a shared message-quality validation layer in both frontend and Firebase Functions. The old minimum-length-only check was not enough because random strings longer than the minimum could still submit. Current validation rejects obvious repeated/random strings and messages without enough readable word-like content using the shared user-facing error:

```text
Please enter a clear message so we can understand your request.
```

This is not intended to be AI moderation. It is a lightweight anti-junk guard that complements Turnstile. Turnstile remains bot protection; message-quality validation handles obvious human or bot junk content.

Submit behavior rules:

```text
Idle: Submit + send icon
Submitting: Submit + animated spinner icon
Field-specific validation: inline helper text
Network / bot protection / delivery failures: shared toast
```

Turnstile should use the stable managed-widget path. Do not reintroduce long invisible-token waits that make the button look stuck. If no token is available, show a toast asking the user to complete bot protection.

User confirmation emails should act as a basic receipt while fitmacros does not have a ticketing system. Confirmation emails may include:

```text
Category
Submitted message
Attachment filenames
```

Confirmation emails must not include technical context, browser/device metadata, internal routing details, or actual attachment files copied back to the user. BCC to fitmacros support remains expected.

Repeated social-link UI should continue using the shared public social component so mobile touch/focus states do not linger after taps.

## 2026-06-12 More menu premium marker and Profile subscription section

Premium-gated navigation rows should keep their original feature icon. Do not replace the original feature icon with a lock and do not tint the entire icon/text row as premium. Instead, use the shared `PremiumLockBadge` at the far right of the row.

Expected pattern:

```text
[feature icon] Feature label        [gold lock]
```

This applies to shared menu/action surfaces, including the main More menu Simulator row and the meal template Auto-log action row.

The premium accent should remain a gold token, but not the harsh neon yellow that becomes hard to read in light theme. Use the shared `--premium` token for premium badges and premium CTAs rather than one-off colors.

The main More menu should preserve its special Profile card and bottom placement for Theme, Accent, and Sign out. Secondary links may be grouped under lightweight category labels, but do not introduce divider lines.

Profile should include a Subscription section immediately after the profile summary card. The section should be collapsed by default, use the same collapsible section language as the rest of Profile, and use the existing Paddle portal session flow for Manage subscription. Free users should see Free plus Go Premium. Premium users should see plan, start date, next billing date, and Manage subscription.

## 2026-06-15 Public asset cleanup correction

The current public implementation no longer uses dedicated Contact/Feedback hero image assets. The following files were removed during the public landing/sign-in cleanup because they were not referenced by the active source code:

```text
public/brand/fitmacros-contact-hero.webp
public/brand/fitmacros-feedback-hero.webp
```

The active landing imagery is limited to the viewport-specific landing hero, Premium, and Workflow assets that are referenced by the current public landing code:

```text
public/brand/fitmacros-landing-hero-desktop.webp
public/brand/fitmacros-landing-hero-tablet.webp
public/brand/fitmacros-landing-hero-mobile.webp
public/brand/fitmacros-landing-premium-bg-desktop.webp
public/brand/fitmacros-landing-premium-bg-tablet.webp
public/brand/fitmacros-landing-premium-bg-mobile.webp
public/brand/fitmacros-landing-workflow.webp
```

Older notes above are historical implementation notes and should not be treated as the current asset inventory when auditing the repo.


## 2026-06-15 Public landing Premium and login correction

The active Premium landing background is based on the approved phone/mockup master image. The desktop asset should not be an extremely wide crop because that removes too much vertical context and makes the Premium band look cramped. Keep the active Premium assets as viewport-specific WebP files derived from the approved master image:

```text
public/brand/fitmacros-landing-premium-bg-desktop.webp
public/brand/fitmacros-landing-premium-bg-tablet.webp
public/brand/fitmacros-landing-premium-bg-mobile.webp
```

Do not add green, blue, or accent-colored ambient overlays over the approved landing images. Readability overlays may be used, but they should stay neutral black and should not visually recolor the photography/mockup assets.

The public secondary button should remain visually secondary. It uses the shared `publicSecondary` variant, but its font weight should stay lighter than the primary CTA so secondary actions such as `Explore Features` and `View Plans` do not visually overpower primary actions.

The public login route is a public/auth UI surface, not a full marketing page. It should not render the public footer, should not duplicate the top-nav fitmacros brand inside the form, and should reuse shared public form/card edges and shared public social-connect UI.

Facebook and magic-link authentication are intentionally deferred until after this public UI correction pass is approved. Do not mix auth-provider implementation with this landing/login visual correction branch.
