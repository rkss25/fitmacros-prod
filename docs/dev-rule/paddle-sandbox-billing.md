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
