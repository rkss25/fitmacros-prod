# Admin Server Jobs shared UI implementation

Date: 2026-06-19

## Purpose

This note documents the Admin Server Jobs refinement that keeps the job monitor generic, shared-component-aligned, and low-cost.

## Product rules

- The Admin Server Jobs section should show the same high-level fields for every job:
  - Status
  - Due
  - Last Run
  - Failures
- Status reflects whether the job is currently running or whether the latest retained run had failures.
- Due reflects current due queue/work count for the selected job.
- Last Run reflects the latest backend job run timestamp, not the Admin page refresh timestamp.
- Failures reflects latest retained write/process failures.
- Logs are intentionally high-level retained records, not expensive per-user/per-template detail logs.
- Job-specific log table columns may remain generic/high-level, but the summary fields above must stay consistent.

## Shared UI rules

- Reuse existing shared form controls for the Jobs selector.
- Reuse the existing shared IconButton behavior/sizing for the Logs CSV action.
- Do not add Admin-only dropdown/button styling unless a shared primitive cannot meet the need.
- Keep labels compact: `Jobs` and `Logs`.
- Show selected job description and scheduled frequency directly under the Jobs selector.

## Backend rules

- Manual Admin Dry Run and Run Job actions must be routed through generic server-job endpoints.
- Manual actions must respect each job's existing queue/due-work model.
- Dry Run may write Admin audit/job-run records, but must not mutate business state for queue jobs.
- Job logs are pruned by type:
  - `auto_backfill`: 48 records
  - `premium_billing_reconciliation`: 10 records
  - `template_access_reconciliation`: 10 records
  - future default: 10 records

## Validation

Relevant checks:

```bash
node --check functions/index.js
node ./scripts/run-eslint.mjs src/features/admin/AdminScreen.jsx src/features/admin/adminApi.js src/features/admin/AdminScreen.test.jsx src/features/admin/adminApi.test.js functions/index.js
npm run lint:typography
npm run lint:typography:contrast
npm test -- src/features/admin/AdminScreen.test.jsx src/features/admin/adminApi.test.js --pool=forks --poolOptions.forks.singleFork=true
cd functions && npm test
npm run build
rm -rf dist
node scripts/check-generated-artifacts.mjs
```

## Deployment

Deploy the new Firestore index and the changed Admin functions:

```bash
firebase deploy --only firestore:indexes --project fitmacros-219b1
firebase deploy --only functions:adminGetServerJobsOverview,functions:adminGetJobRuns,functions:adminPreviewServerJob,functions:adminRunServerJob --project fitmacros-219b1
```

Frontend/Vercel deployment is required because the Admin UI and Admin API client changed.
