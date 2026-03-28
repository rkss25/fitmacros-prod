# Stripe operations runbook for FitMacros

Use this as the quick operator checklist when you need to manage Stripe billing without re-learning the full setup.

## A. Create or update the monthly price

1. Open Stripe sandbox or live mode intentionally.
2. Open `fitmacros Premium` product.
3. Create or select the monthly recurring price.
4. Copy the `price_...` id.
5. Update the deployed config value for `STRIPE_PREMIUM_MONTHLY_PRICE_ID=price_...`.
6. Confirm `STRIPE_ALLOWED_ORIGINS` still matches your active app origins.
7. Redeploy functions.
8. Run a checkout test.

## B. Rotate secrets

### Stripe API secret

1. Rotate the secret in Stripe.
2. Update it with `firebase functions:secrets:set STRIPE_SECRET_KEY`.
3. Redeploy functions.
4. Test checkout and portal.

### Webhook signing secret

1. Open Stripe Workbench webhook destination.
2. Reveal or rotate the signing secret.
3. Update it with `firebase functions:secrets:set STRIPE_WEBHOOK_SECRET`.
4. Redeploy functions.
5. Trigger a real or test webhook event.

## C. Change webhook URL

1. Deploy functions.
2. Copy the latest deployed `stripeWebhook` URL.
3. Open Stripe Workbench webhook destination.
4. Replace the endpoint URL.
5. Save.
6. Re-copy the signing secret if Stripe regenerates or changes it.
7. If Stripe rotates the signing secret, store it again with `firebase functions:secrets:set STRIPE_WEBHOOK_SECRET`.
8. Redeploy functions.

## D. Redeploy commands

From project root:

```bash
firebase deploy --only functions
```

Single function:

```bash
firebase deploy --only functions:createStripeCheckoutSession
firebase deploy --only functions:createStripePortalSession
firebase deploy --only functions:stripeWebhook
```

## E. When checkout fails from browser

Check in this order:

1. browser console for CORS or auth errors
2. Stripe Workbench webhook delivery
3. current deployed function URL
4. deployed secret/config values
5. whether functions were actually redeployed or skipped

## F. When premium does not unlock after payment

Check in this order:

1. `checkout.session.completed` arrived in Stripe
2. `customer.subscription.created` or `updated` arrived
3. webhook endpoint returned success
4. Firestore entitlement doc updated
5. app refreshed billing state

## G. Current hard requirements

- Firebase project on Blaze
- managed secrets configured in Firebase Functions
- `STRIPE_ALLOWED_ORIGINS` set for production and local origins
- local machine for Firebase deploy
- StackBlitz only for frontend testing and editing
