# fitmacros soft-launch public pages implementation plan

## Document control
- Status: implementation plan
- Scope: repo-aligned execution plan for public/help pages and structured communication flows
- Source of truth:
  - latest uploaded repository
  - `src/docs/architecture/public-pages-soft-launch-requirements.md`
- Goal: smallest safe launch-ready implementation, not a redesign

---

## 1. implementation objective

Implement a professional, launch-ready public/help surface for fitmacros while keeping the scope tight enough to avoid delaying launch.

The plan must deliver:
- richer public/help-page content
- clear support-path separation
- working Contact flow
- working authenticated-first Feedback flow
- server-side structured email delivery to `hello@fitmacros.app` using Resend
- a one-time structured welcome email sent after first successful registration

---

## 2. current verified root cause

### 2.1 content problem
The public pages currently read as concise and structurally clean, but not yet sufficiently detailed or product-mature for soft launch.

### 2.2 support-path problem
The public/help pages exist, but some of them still risk overlapping semantically unless their roles are strengthened in both content and UX.

### 2.3 communication problem
The repo currently has no working structured Contact or Feedback intake flow. Without structured intake, exposing `hello@fitmacros.app` directly would create random, low-quality inbox traffic.

### 2.4 architecture opportunity
The repo already has:
- a stable public content layer
- Firebase Functions backend infrastructure
- secure secret handling patterns

This means the safest implementation is to **extend the current system**, not replace it.

---

## 3. final architecture for this phase

## 3.1 frontend ownership
Frontend public pages own:
- content rendering
- page layout
- help-path explanation
- form UI
- validation feedback UI
- authenticated vs anonymous gating in the public Feedback page

## 3.2 backend ownership
Firebase Functions own:
- request validation
- anti-spam checks
- authentication verification for protected submission routes
- Resend API calls
- structured subject/body generation
- secure secret usage
- safe logging / delivery-failure handling

## 3.3 provider ownership
Resend owns:
- outbound email delivery to `hello@fitmacros.app`

## 3.4 mailbox ownership
`hello@fitmacros.app` owns:
- inbox receipt of structured submissions
- Gmail rules/labels configured outside the repo

---

## 4. recommended implementation shape

## 4.1 communication model
### Contact
- public page
- public form
- submission goes to backend function
- backend sends structured email to `hello@fitmacros.app`

### Feedback
- public page exists
- anonymous visitors see explanation + sign-in CTA
- authenticated users see structured form
- submission goes to authenticated backend function
- backend sends structured email to `hello@fitmacros.app`

### Support Center
- no form in this phase
- hub/routing page only

### Troubleshooting / FAQ / Status
- content pages only in this phase

---

## 5. exact repo areas to update

## 5.1 public content layer
Primary content files to revise:
- `src/features/public/growthPageContent.js`
- `src/features/public/infoPages.js`
- `src/features/public/pageContent.js`
- `src/features/public/publicContent.js` if needed

## 5.2 public screen layer
Primary UI files to revise:
- `src/features/public/LandingScreen.jsx`
- `src/features/public/InfoPageScreen.jsx`
- `src/features/public/FeaturesScreen.jsx`
- `src/features/public/PricingScreen.jsx`

## 5.3 new public form layer
Recommended new files:
- `src/features/public/components/PublicPageFormShell.jsx`
- `src/features/public/components/ContactForm.jsx`
- `src/features/public/components/FeedbackForm.jsx`
- `src/features/public/components/PublicFormField.jsx`
- `src/features/public/components/PublicFormSubmitState.jsx`

## 5.4 public runtime / submission layer
Recommended new files:
- `src/features/public/lib/publicSubmissionApi.js`
- `src/features/public/lib/publicSubmissionValidation.js`
- `src/features/public/lib/publicSubmissionSubjects.js`

## 5.5 auth/context reuse
Potential existing dependencies to integrate rather than duplicate:
- auth store / current user state
- route context helpers if already available
- observability helpers for safe metadata capture

## 5.6 backend layer
Primary backend file to extend:
- `functions/index.js`

Potential supporting backend files to add:
- `functions/contactSubmissionHelpers.js`
- `functions/feedbackSubmissionHelpers.js`
- `functions/resendHelpers.js`
- `functions/submissionSecurityHelpers.js`

## 5.7 environment / secrets
Files likely needing updates:
- `functions/.env.example`
- backend secret configuration instructions in docs

## 5.8 tests/docs
Likely files to add/update:
- public page tests for new content/flows
- backend helper tests
- docs update in `src/docs/architecture/`

---

## 6. exact implementation phases

## phase 1 — public/help content hardening

### goal
make the public/help pages read like a soft-launch-ready product site before wiring forms.

### work
1. expand landing page content substantially
2. rewrite FAQ with grouped real questions
3. convert Support Center into a true hub page
4. rewrite Troubleshooting as actionable issue-based content
5. define Status as an honest manual-status page
6. sharpen Contact and Feedback page copy so their purposes are distinct
7. enrich secondary pages where needed without broad redesign

### affected files
- `growthPageContent.js`
- `infoPages.js`
- `pageContent.js`
- possibly `LandingScreen.jsx` / `InfoPageScreen.jsx` if new sections/components are required

### acceptance gate
- content is materially more complete
- no page role overlap remains
- help stack feels intentional and professional

---

## phase 2 — public Contact form

### goal
ship a fully working structured public Contact form.

### UI requirements
- category dropdown required
- name required
- email required
- message required
- clear success/error state
- clear response expectation copy
- no raw inbox-first CTA

### backend requirements
- endpoint validates payload
- honeypot support
- message length limits
- category allowlist
- safe logging only
- Resend send to `hello@fitmacros.app`
- structured subject generation
- `Reply-To` = submitter email

### subject mapping
- `Contact - Billing`
- `Contact - Business Inquiry`
- `Contact - Partnership`
- `Contact - Press`
- `Contact - General Inquiry`

### acceptance gate
- public submission succeeds
- inbox receives structured mail
- invalid submissions fail gracefully

---

## phase 3 — authenticated-first Feedback flow

### goal
ship a product-feedback path that prefers account-linked credibility over anonymous noise.

### anonymous visitor behavior
- page explains purpose of Feedback
- page explains why account-linked feedback is preferred
- page shows sign-in CTA
- anonymous free-form product feedback form is not required in this phase

### authenticated user behavior
- show structured feedback form
- prefill email/name if available
- include contextual metadata in payload

### backend requirements
- authenticated endpoint or verified identity requirement
- allowlist for feedback types
- structured subject generation
- route/context metadata in email body where available

### subject mapping
- `Feedback - Feature Request`
- `Feedback - Bug Report`
- `Feedback - UX Feedback`
- `Feedback - General Suggestion`

### acceptance gate
- authenticated user can submit feedback successfully
- anonymous visitor cannot generate noisy product feedback by default
- inbox receives high-quality structured feedback emails

---


## phase 4 — one-time welcome email

### goal
ship a single professional welcome email after first successful registration without opening broader lifecycle-email scope.

### trigger
- first successful registration only
- must be idempotent; no duplicate sends on later sign-ins

### delivery requirements
- server-side send via Resend
- from: `fitmacros <hello@fitmacros.app>`
- subject: `Welcome - fitmacros`
- recipient: authenticated user email

### content requirements
- welcome confirmation
- one primary next step
- direct users to Support Center, Contact, and Feedback instead of encouraging raw email replies
- no promotional campaign language

### acceptance gate
- a first-time registrant receives exactly one welcome email
- later sign-ins do not resend the message
- email content remains short, clear, and transactional

## phase 4 — shared submission hardening

### goal
ensure the submission system is safe enough for launch.

### required controls
- honeypot
- length limits
- origin validation
- rate limiting strategy
- spam-resistant validation
- safe diagnostics
- no browser-exposed secrets

### note
Do not overengineer this into a ticketing system.

---

## phase 5 — status/manual operations polish

### goal
make Status operationally honest and easy to maintain.

### work
- define content model for current state
- define manual update pattern
- define last-updated field
- define basic incident-note structure

### acceptance gate
- page can be updated manually without code chaos
- status language is clear and credible

---

## 7. recommended backend design

## 7.1 Firebase Functions over a new server platform
Use the existing Firebase Functions backend rather than introducing a second backend path just for forms.

### why this is correct
- existing secure backend already exists
- existing secret pattern already exists
- keeps operational shape simpler
- avoids splitting backend responsibility between Vercel and Firebase for no reason

## 7.2 function surface
Recommended endpoints:
- `submitContactInquiry`
- `submitFeedback`

These can be implemented as `onRequest` handlers with explicit validation and CORS control.

## 7.3 Resend secrets
Recommended secret/env model:
- `RESEND_API_KEY`
- `RESEND_FROM_EMAIL=hello@fitmacros.app`
- `RESEND_TO_EMAIL=hello@fitmacros.app`

Production-readiness note:
- do not treat Contact or Feedback as live until all three Resend values are configured
- `RESEND_FROM_EMAIL` must be a sender/domain verified in Resend
- public submission origins must be configured explicitly through `PUBLIC_ALLOWED_ORIGINS` and, for ephemeral dev containers only, optional wildcard `PUBLIC_ALLOWED_ORIGIN_PATTERNS`

## 7.4 no welcome-email send path
Do not add welcome-email behavior during this implementation. Keep all Resend behavior limited to structured intake submission.

---

## 8. recommended frontend behavior details

## 8.1 Contact page UX
- short explanation of what Contact is for
- structured public form
- note that product ideas belong in Feedback
- no giant wall of text
- trust-building copy around response expectations

## 8.2 Feedback page UX
### anonymous user
- explanation of why fitmacros prefers account-linked feedback
- CTA to sign in
- optional note that Contact is for business/account matters, not product ideas

### authenticated user
- show structured feedback form
- prefill known identity data
- do not make the user type obvious context repeatedly if it can be attached automatically

## 8.3 Support Center UX
- four or five clear cards/sections
- where to go for FAQ
- where to go for Troubleshooting
- where to check Status
- when to use Contact
- when to use Feedback

## 8.4 Troubleshooting UX
- issue cards or grouped issue blocks
- step-by-step format
- clear escalation path when self-serve fails

---

## 9. validation plan

## 9.1 frontend validation
Run after implementation:
- `npm test`
- `npm run lint`
- `npm run build`

## 9.2 backend validation
Also validate:
- function unit tests for payload validation and subject mapping
- manual local test submissions for Contact and Feedback
- manual email receipt verification in `hello@fitmacros.app`

## 9.3 manual UX checklist
- anonymous Contact works
- anonymous Feedback does not default to noisy product submission
- authenticated Feedback works
- structured subjects are correct
- Support Center routes users clearly
- no page feels duplicative

---

## 10. rollout order

### step 1
content hardening first

### step 2
Contact form end-to-end

### step 3
authenticated Feedback end-to-end

### step 4
shared submission hardening + docs

### step 5
final public-page polish

This order reduces risk because the public/help IA is stabilized before wiring communication flows.

---

## 11. risks and mitigations

## risk 1 — support overlap remains
**Mitigation**
Lock page roles before implementing forms.

## risk 2 — noisy anonymous feedback
**Mitigation**
Make feedback authenticated-first for launch.

## risk 3 — inbox becomes messy
**Mitigation**
Use normalized subject taxonomy and avoid direct inbox-first CTAs.

## risk 4 — implementation drifts into broad redesign
**Mitigation**
Constrain work to existing public-page architecture and minimal new shared components.

## risk 5 — outbound welcome email confuses support routing
**Mitigation**
Do not implement welcome-email behavior in this phase.

---

## 12. done definition

This work is complete only when:
- public/help pages read as materially more complete and professional
- Support Center acts as a hub
- Contact works publicly with structured email delivery
- Feedback works as an authenticated-first product channel
- Resend is integrated server-side only
- email subjects are rule-friendly
- no welcome-email scope was added
- the implementation remains launch-safe and non-bloated
