# SEC-03 — Public ingress abuse and release guard hardening

**Source:** `rkss25/fitmacros-prod`, start checkpoint `742c4ee28bf0db492980af7bfa3d95645c1acd8b`.  
**Audit findings:** FSA-004, FSA-005, FSA-008, FSA-009 (medium, source-level concerns; no production abuse confirmed).  
**Owners:** `functions/index.js` server-owned HTTP ingress and Firestore transactions; `functions/publicIngressRateHelpers.js` pure shared admission/identity policy; `scripts/check-secret-exposure.mjs` repository guard; `scripts/validate-firebase-runtime-config.mjs` Firebase release preflight. No UI, auth-provider, entitlement, scanner/quota, native or domain changes.

## 1. Public observability ingress

- Previously, an unverified anonymous POST could choose a fresh `message` or `route` and evade the instance-local Map throttle. The same identity also had separate budgets per Functions instance.
- Ingress now rejects malformed/nonobject diagnostic envelopes and oversized JSON (24 KiB), then consumes **two durable Firestore budgets in one transaction** before writing a diagnostic: per observed caller IP **30 events/minute**, and a per-shard service envelope of **60 events/minute** across 16 fixed shards. Thus the total accepted diagnostic volume is conservatively bounded at a theoretical **960/minute across all shards**, subject to transactional contention; no message/route/type/origin controls the bucket identity.
- When a budget is exhausted, the endpoint returns the existing best-effort `202 { accepted:true, throttled:true }` response without logging the record. On Firestore failure it returns 503 without emitting an unbounded log error per attempt.
- Anonymous **originless** clients still work; this is not identity authentication. Origin allowlisting for Origin-present requests and sensitive-field sanitization are retained. Existing client-side best-effort telemetry remains unchanged.
- A durable budget necessarily adds Firestore read/write cost and may suppress legitimate bursts. Thresholds are intentionally conservative initial release values; monitor synthetic tests, Cloud Logging volume, quota/transaction contention and false positives before deploying.

## 2. Magic-link email delivery

- The pre-existing recipient+IP+Origin cooldown is retained. In the **same Firestore transaction**, the endpoint additionally checks **12 requests/10 minutes per observed caller IP**, regardless of target email or Origin, and a per-shard budget of **30 requests/10 minutes** across 16 fixed shards (maximum 480 accepted events per 10 minutes across shards, assuming no contention). If any limit denies, *none* is debited and no sign-in link is generated or email sent.
- The sender/recipient validation, authorized HTTPS return URL, Resend readiness, platform-specific magic-link settings, and native iOS/Android originless entry path are unchanged. The request body's `platform` remains **unattested** and must not be treated as proof of native origin. For higher assurance, a separately reviewed native app attestation/turnstile equivalent and provider-side spend budget would be required.
- Caller IP policy is derived conservatively from the **penultimate entry of Google-inserted X-Forwarded-For** (not the attacker-controlled leftmost prefix) with socket IP fallback. Google Functions ingress topology must be confirmed using sanitized headers in an approved test environment, because additional CDNs/proxies may change which hop is the observed caller. IP identity alone is imperfect due to VPNs, carrier NAT, proxies and IPv6 addresses.

## 3. Secret exposure scanner

- The existing recognizable credential patterns, public Firebase/Paddle client-key exemptions and Git-tracked/exported-source checks are preserved.
- The scanner now inspects **all regular tracked/exported files**, regardless of extension: known ASCII token patterns in synthetic PNG/WASM/unknown-format content are inspected in bounded 64 KiB streaming reads; common UTF-16LE token content is inspected too. Retains up to 4096 characters across chunk boundaries.
- Secret *values* are never printed by findings. The GitHub guard runs synthetic binary/UTF-16/cross-chunk tests alongside known public-token examples.
- This is still not a general anti-secret guarantee. It cannot reliably inspect **compressed or encrypted archives** or detect every unknown/encoded secret format; it does not rewrite history, inspect provider IAM, or prove a released bundle secret-free without its own export verification. Further entropy/credential classification could raise false positives and needs separate testing. No real private credential was used as a test fixture.

## 4. Firebase runtime configuration preflight

- The two normal deploy scripts now use **one read-only Node 22 validator** before dependency installation and any Firebase CLI use. A comment-only, missing, empty, duplicated, placeholder, or malformed `functions/.env` fails the preflight rather than merely passing `-s`.
- The initial required non-secret inventory is Paddle environment, approved Paddle and public-submission origins, secure app URL, monthly/annual Paddle price identifiers, RevenueCat's single approved webhook event environment (SEC-01), Resend sender/recipient email addresses, and allowed Turnstile hostnames. Legitimate optional trial price IDs and optional observability-specific overrides do not block releases.
- Values are parsed but never displayed. Provider API keys, webhook signing keys, Turnstile secrets and Resend API keys remain in Firebase Secret Manager via `defineSecret()`; the preflight **does not claim metadata or version readiness for those secrets**. Verify that separately, without fetching values, before production deployment.
- Independent Firestore-only deployment remains unaffected. The existing Node-22 pin, npm lockfile guards, Firestore emulator gate, Functions tests, Firebase CLI and post-deploy checks stay intact.

## 5. Evidence and outstanding validation

**Source checks:** The exact candidate is to be checked for scope, syntactic correctness, positive/negative helper assertions, no token/value logging, unchanged SEC-01/SEC-02 owners and no dependency/native/generated file changes. CI now runs scanner, public-ingress and preflight unit tests on GitHub's Node 22 runner.

**Pending runtime and integration:** Firebase emulator concurrency tests, real Cloud Functions ingress XFF behavior, actual deploy-script preflight against a safely configured `functions/.env`, valid real browser/PWA/native magic links and telemetry, provider rate/spend budgets, and cost/volume monitoring. No real emails, Firebase deploy, payment/webhook actions, account data mutation, or production flood testing is authorized by this source batch.

**Safe staged test matrix:** Multiple synthetic emails from one simulated observed IP, one email across callers, spoofed XFF prefixes, 16-shard caps, logger suppression for message/route variations, malformed/oversized telemetry, transaction conflict/retry, missing Firestore, valid Firebase runtime configuration and comment-only/placeholder/invalid fixtures, binary and UTF-16 token fixtures. Verify fail-closed responses without touching real user accounts.

## 6. Rollback and release

The published source ZIP and prior SEC-01/SEC-02 snapshots remain audit references. Do not deploy Functions until a separate release authorization and the above runtime/provider checks succeed. If a genuine runtime regression is found, make a new non-force corrective commit based on live main rather than force-pushing or restoring older code.
