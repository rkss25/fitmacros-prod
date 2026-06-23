# fitmacros Scale Cost and Profitability Model

Date: 19-Jun-2026

## Purpose

This model estimates monthly infrastructure cost and profitability for the current fitmacros architecture after the Premium/Admin/Server Jobs/Observability hardening phases.

It is intentionally approximate. The goal is to identify the biggest cost drivers and validate whether the current architecture can scale cost-efficiently without compromising user experience.

## Core assumptions

- User count means monthly active users.
- Premium conversion: 5% of MAU.
- Premium price: USD 5.99/month.
- Paddle fee: 5% + USD 0.50 per checkout transaction.
- Free-user ad revenue: USD 0.15 per free MAU/month.
- Average active use: 12 active tracking days per MAU/month.
- Average Firestore reads: 55 reads per active tracking day.
- Average Firestore writes: 8 user-flow writes per active tracking day.
- Premium auto-log/write overhead: 4 additional writes per Premium user day for 20 days/month.
- Average stored data: 2 MB per MAU, including document/index overhead approximation.
- Resend email volume: 1 transactional email/free MAU/month and 4 transactional emails/Premium MAU/month.
- Vercel assumes Pro-level production baseline at small scale and higher CDN/enterprise allowance at larger scale.
- This model excludes salaries, accounting, legal, app store fees, customer support labor, tax remittance complexity, refunds, chargebacks, and paid acquisition.

## Current architecture cost controls already present

- Premium Billing Reconciliation is queue-based, not a broad user scan.
- Template Access Reconciliation is queue-based and skips no-op template writes.
- Auto-log uses capped scheduled batches and server-owned job locking.
- Admin Server Jobs logs are retained with per-type pruning.
- Admin overview uses aggregate/count paths instead of expensive detailed scans.
- Observability remote ingest is throttled on both client and backend.
- Admin audit logs and Paddle webhook event docs now have bounded 90-day server retention cleanup.

## Realistic monthly projection

| MAU | Premium Users @5% | Free Users | Net Premium Revenue After Paddle | Free Ads Revenue | Estimated Infra/Ops Cost | Estimated Net Before Labor/Tax |
|---:|---:|---:|---:|---:|---:|---:|
| 100 | 5 | 95 | $25.95 | $14.25 | $20 | $20 |
| 1,000 | 50 | 950 | $259.53 | $142.50 | $25 | $377 |
| 10,000 | 500 | 9,500 | $2,595.25 | $1,425.00 | $65 | $3,956 |
| 100,000 | 5,000 | 95,000 | $25,952.50 | $14,250.00 | $529 | $39,673 |
| 1,000,000 | 50,000 | 950,000 | $259,525.00 | $142,500.00 | $3,990 | $398,035 |

## Estimated monthly cost breakdown

| MAU | Firestore | Functions / Cloud Run | Vercel / CDN | Resend | Logging / Observability | Scheduler / Build / Artifact Buffer | Total |
|---:|---:|---:|---:|---:|---:|---:|---:|
| 100 | $0 | $0 | $20 | $0 | $0 | $0 | $20 |
| 1,000 | $0 | $0 | $20 | $0 | $0 | $5 | $25 |
| 10,000 | $5 | $5 | $20 | $20 | $5 | $10 | $65 |
| 100,000 | $58 | $37 | $200 | $160 | $50 | $25 | $529 |
| 1,000,000 | $587 | $203 | $2,000 | $825 | $300 | $75 | $3,990 |

## Biggest cost drivers at scale

1. Paddle transaction fees are much larger than Firebase/hosting costs.
2. Vercel/CDN bandwidth becomes more meaningful at 100k+ users.
3. Resend email volume becomes meaningful if product/email flows expand.
4. Firestore storage and reads matter, but the current queue/aggregate approach keeps them controllable.
5. Observability/logging can become expensive only if noisy client loops or backend error storms are not throttled.

## Optimization priorities that preserve user experience

1. Keep user-facing reads cached/deduped, but do not delay visible UI updates after logging food.
2. Continue using server-owned aggregate docs for Admin and analytics summaries.
3. Keep server jobs queue-first and batch-limited.
4. Add no-op write guards wherever reconciliation or triggers touch existing docs.
5. Keep operational collections retained and bounded.
6. Avoid broad collection scans in Functions and Admin paths.
7. Add budget alerts and usage dashboards before meaningful growth.

## Budget alert recommendations

| MAU Stage | Suggested Monthly Budget Alert |
|---:|---:|
| 100 | $50 |
| 1,000 | $100 |
| 10,000 | $250 |
| 100,000 | $1,500 |
| 1,000,000 | $7,500 |

The alert should be lower than the expected revenue margin because unexpected Firestore reads, logging spikes, or Vercel bandwidth spikes can happen before product analytics reveals the cause.
## Follow-up: Rolling quota document model

Date: 23-Jun-2026

- User-facing usage quotas now use a rolling per-user document model instead of one quota document per user per day/week/month.
- Daily, weekly, and monthly groups are stored inside `_usageQuotas/{uid}` and reset by period-key comparison during backend checks/reservations.
- This keeps quota enforcement backend-authoritative while avoiding long-term Firestore document bloat and avoiding a scheduled reset job.
- Scanner signup bonuses remain separate finite wallets because they are one-time credits rather than resetting usage periods.
- Photo quotas are tied to persisted uploaded/captured photo changes, not icon/avatar selections, camera retries, or canceled drafts.

