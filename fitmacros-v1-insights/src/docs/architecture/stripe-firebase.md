# Stripe + Firebase setup for FitMacros

This document is the working guide for FitMacros premium billing.

It explains:

- what Stripe objects exist
- what Firebase functions are deployed
- which files hold the billing logic
- how to create, update, and test the monthly premium plan
- how to rotate secrets safely
- how to troubleshoot the exact issues we hit during setup

## 1. Current billing architecture

FitMacros uses this flow:

1. Frontend opens Premium screen.
2. Frontend calls deployed Firebase Functions.
3. Firebase Functions create a Stripe Checkout or Customer Portal session.
4. Stripe sends subscription lifecycle events to the deployed `stripeWebhook` endpoint.
5. The webhook writes premium entitlement state into Firestore.
6. The app reads Firestore billing state as the source of truth for Premium.

## 2. Stripe objects currently used

### Product

- `fitmacros Premium`

### Monthly price

- one recurring monthly price for Premium
- must use the Stripe **price id** in code and env, not the product id
- valid id format: `price_...`
- invalid id for checkout env: `prod_...`

### Customer Portal

- enabled in Stripe dashboard
- allows users to manage payment method, invoices, and cancellation

### Webhook destination

- created in Stripe Workbench
- points to the deployed Firebase webhook function
- listens to these events:
  - `checkout.session.completed`
  - `customer.subscription.created`
  - `customer.subscription.updated`
  - `customer.subscription.deleted`
  - `invoice.payment_succeeded`
  - `invoice.payment_failed`

## 3. Firebase functions currently used

### `createStripeCheckoutSession`

Creates a Stripe Checkout session for the authenticated user.

### `createStripePortalSession`

Creates a Stripe Customer Portal session for the authenticated user.

### `stripeWebhook`

Receives Stripe events and updates Firestore billing state.

## 4. Key files in the repo

### Frontend

- `src/features/premium/PremiumPlansScreen.jsx`
- `src/lib/firebase/stripeBilling.js`
- `src/stores/billingStore.js`
- `src/stores/billingStore.selectors.js`
- `src/domain/subscription.js`

### Backend

- `functions/index.js`
- `functions/package.json`

### Documentation

- `src/docs/architecture/stripe-firebase.md`
- `src/docs/operations/stripe-runbook.md`

## 5. Required environment variables

Managed secrets must be stored in Firebase Functions secrets:

```bash
firebase functions:secrets:set STRIPE_SECRET_KEY
firebase functions:secrets:set STRIPE_WEBHOOK_SECRET
```

Non-secret billing config remains in the Functions environment:

```env
STRIPE_PREMIUM_MONTHLY_PRICE_ID=price_...
STRIPE_FUNCTIONS_REGION=us-central1
STRIPE_ALLOWED_ORIGINS=https://fitmacros.app,http://localhost:5173
```

Optional:

```env
STRIPE_PORTAL_CONFIGURATION_ID=...
```

## 6. Important rules

### Use the price id, not the product id

- correct: `price_...`
- wrong: `prod_...`

### Keep the env filename exact

- correct: `.env.fitmacros-219b1`
- wrong: `env.fitmacros-219b1`

### Do not use the same alias name as the Firebase project id

If the alias and project id are identical, Firebase may treat one env file as both alias and project-id config.

Preferred `.firebaserc` pattern:

```json
{
  "projects": {
    "default": "fitmacros-219b1"
  }
}
```

### Deploy from local machine, not StackBlitz

Use StackBlitz for editing UI if you want, but use the local PC terminal for:

- Firebase CLI login
- Functions deploy
- secret/env changes
- troubleshooting deploys

## 7. Initial setup checklist

### Stripe dashboard

1. Create the product `fitmacros Premium`.
2. Create one recurring monthly price.
3. Enable Customer Portal.
4. Save the monthly **price id**.
5. Create webhook destination in Workbench.
6. Copy the webhook signing secret.

### Firebase / Google Cloud

1. Upgrade project to Blaze.
2. Enable Firebase CLI login locally.
3. Link the project with Firebase CLI.
4. Deploy functions from local PC.

## 8. Deploy checklist

Run from project root.

### Install root dependencies

```bash
npm install
```

### Install functions dependencies

```bash
cd functions
npm install
cd ..
```

### Deploy functions

```bash
firebase deploy --only functions
```

### If only one function needs redeploy

```bash
firebase deploy --only functions:createStripeCheckoutSession
```

## 9. Current webhook destination pattern

After deployment, use the deployed Cloud Run URL shown by Firebase, for example:

```text
https://stripewebhook-<hash>-uc.a.run.app
```

Do not keep using the old `cloudfunctions.net` URL if Firebase outputs a new Cloud Run function URL.

## 10. Stripe Workbench webhook setup

### Event destination URL

Use the deployed `stripeWebhook` URL.

### Events to select

- `checkout.session.completed`
- `customer.subscription.created`
- `customer.subscription.updated`
- `customer.subscription.deleted`
- `invoice.payment_succeeded`
- `invoice.payment_failed`

### After saving

1. open the destination
2. reveal the signing secret
3. copy `whsec_...`
4. store it with `firebase functions:secrets:set STRIPE_WEBHOOK_SECRET`
5. redeploy functions

## 11. Firestore source of truth

Frontend Premium state should come from Firestore sync written by the webhook.

Expected server-owned paths:

- `users/{uid}/entitlements/premium`
- `users/{uid}/private/billing_profile`
- `users/{uid}/private/subscription_state`

## 12. Normal test flow

### Checkout test

1. Sign in to FitMacros.
2. Open Premium screen.
3. Click the monthly checkout CTA.
4. In Stripe Checkout, use test card:
   - `4242 4242 4242 4242`
   - any future expiry date
   - any valid CVC
5. Complete checkout.
6. Check Stripe Workbench webhook events.
7. Refresh the app if needed.
8. Confirm user becomes Premium.

### Portal test

1. While Premium is active, open the Premium screen.
2. Launch Stripe Customer Portal.
3. Verify you can:
   - view billing
   - update payment method
   - cancel at period end

## 13. How to change the monthly premium price later

1. In Stripe, create a new recurring monthly price under the Premium product.
2. Copy the new `price_...` id.
3. Update `STRIPE_PREMIUM_MONTHLY_PRICE_ID` in `functions/.env.fitmacros-219b1`.
4. Redeploy functions.
5. Test checkout again.

Important:

- existing subscriptions generally remain on their existing price unless explicitly migrated
- changing the env variable changes only new checkout sessions

## 14. How to rotate secrets safely

### Rotate Stripe secret key

1. Rotate the test or live secret key in Stripe.
2. Update it with `firebase functions:secrets:set STRIPE_SECRET_KEY`.
3. Redeploy functions.
4. Test checkout and portal.

### Rotate webhook signing secret

1. Open the webhook destination in Stripe.
2. Rotate or re-copy the current signing secret.
3. Update it with `firebase functions:secrets:set STRIPE_WEBHOOK_SECRET`.
4. Redeploy functions.
5. Trigger a test event or perform checkout.

## 15. Local versus StackBlitz workflow

### Use StackBlitz for

- frontend UI changes
- premium screen layout changes
- normal app behavior checks

### Use local PC for

- Firebase CLI login
- Functions deploy
- env file changes
- Cloud IAM fixes
- Stripe + Functions production-style troubleshooting

## 16. Troubleshooting log from this setup

### Problem: `firebase login` failed in StackBlitz

Cause:

- localhost auth flow is unreliable in StackBlitz

Fix:

- use local Windows terminal for Firebase CLI login and deploy

### Problem: `npm install -g firebase-tools` failed in StackBlitz

Cause:

- global install permissions blocked in cloud container

Fix:

- use local machine for Firebase CLI

### Problem: Functions deploy required Blaze plan

Cause:

- Artifact Registry / Functions deployment requires Blaze

Fix:

- upgrade Firebase project billing plan

### Problem: build service account permission error

Cause:

- Cloud build account missing required role

Fix:

- grant the build service account `Cloud Run Builder`

### Problem: env alias/project id conflict

Cause:

- alias name matched project id, causing Firebase dotenv ambiguity

Fix:

- use a different alias such as `default`
- keep env file as `.env.fitmacros-219b1`

### Problem: CORS blocked checkout from StackBlitz

Cause:

- deployed checkout and portal entry functions were not browser-safe for preflight

Fix:

- switch checkout and portal flow to explicit HTTP handlers with CORS support

### Problem: changing callable to HTTPS was rejected by Firebase

Cause:

- Firebase does not allow trigger-type change in place

Fix:

- delete the old functions first
- redeploy the new HTTP versions

### Problem: using `prod_...` in env

Cause:

- product id was used instead of price id

Fix:

- use `price_...` in `STRIPE_PREMIUM_MONTHLY_PRICE_ID`

## 17. Before going live

Before switching from sandbox to live mode:

1. create the live product and live recurring price in Stripe
2. create live webhook destination
3. copy live webhook secret
4. use live secret key instead of test key
5. update env file values
6. redeploy functions
7. fully retest checkout, webhook, portal, and premium unlock
8. verify cancellation behavior in live Customer Portal

## 18. Safe operating checklist

Before each billing change:

- confirm whether the change affects sandbox or live mode
- confirm you are editing the correct Firebase project
- confirm you are editing the correct env file
- confirm the price id starts with `price_`
- redeploy functions after env changes
- run one full checkout test after important billing changes

## 19. Current expected premium behavior

When everything is working:

- free user clicks Premium CTA
- app opens Stripe Checkout
- successful checkout triggers Stripe webhook
- webhook writes premium entitlement to Firestore
- app reflects Premium access from billing state
- existing premium user can open Customer Portal from the app
