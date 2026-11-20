# Secret and environment configuration hardening

## Security boundary

Firebase web config, Paddle client tokens, RevenueCat client/test keys, Turnstile site keys, and advertising identifiers are client-public configuration, not private credentials. VITE_ and EXPO_PUBLIC_ variables ship in app bundles. Never put private provider keys, webhook secrets, signing material, admin tokens, Resend API keys, or Turnstile secret keys in these variables, Expo extra, or client components. Existing Firebase Functions defineSecret() server secret ownership is preserved.

## Moving environment configuration out of Git

The current Git tree no longer tracks .env, .env.development, or functions/.env. The tracked .env.example and functions/.env.example are SAFE KEY INVENTORIES with blank, non-live values.

Before pulling the change that untracks these files, make secure backups of any local copies outside the repository: Git may delete files it previously tracked. Do not commit backups, attach them to tickets, or publish them in ZIP packages. For local development, copy .env.example to .env or .env.development and fill client-safe values from your configuration source. The web Expo bridge maps VITE_ keys to EXPO_PUBLIC_ counterparts.

The Vercel production environment must retain its own Firebase/Paddle/Turnstile variables; confirm these in the Vercel project before web deployment. EAS builds must use appropriate EAS environment settings; local environment files are excluded by .easignore.

To deploy Firebase Functions, restore NON-SECRET runtime settings to an ignored local functions/.env from the functions/.env.example key inventory. Keep private credentials in Firebase Secret Manager with defineSecret() bindings. Backend/full deploy scripts now run `scripts/validate-firebase-runtime-config.mjs` to reject missing, blank, placeholder, malformed or incomplete non-secret configuration before calling Firebase. This does not verify Secret Manager bindings; validate metadata/version readiness separately. Firestore-only deployment remains independent.

## Enforcement and verification

- npm run repo:hygiene:validate checks tracked files and known credential signatures in source.
- node --test scripts/check-secret-exposure.test.mjs verifies both rejection and permitted public config.
- GitHub Actions checks every push/PR; requiring its check status in branch protection or a ruleset must be configured separately. Actions alone cannot stop every direct push.
- npm run web:build checks source before Expo export and scans dist/ after export, making accidental credential publication a failed Vercel build.

SEC-03: the scanner reads **all tracked source and exported file formats**, including binary assets, in bounded streaming chunks to recognize known ASCII/UTF-16LE secret signatures. The security CI additionally runs synthetic binary fixtures. It still cannot reliably inspect encrypted/compressed archives, arbitrary encodings, unrecognized secret formats or historical commits. Keep human review, least privilege, provider-side monitoring and independent export verification. No provider secrets are read or printed by the scanner.

Removing files from the current Git tree does NOT remove them from older commits, clones or historical deployments. No Git history rewrite or provider-secret rotation was performed. If a historical private credential is confirmed, rotate it at its provider and examine relevant access logs. Source/build guards do not establish deployed-runtime or provider-console validation.
