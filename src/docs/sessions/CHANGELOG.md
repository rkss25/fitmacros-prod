## 2026-03-28 — Auth unblock: Firebase helper iframe regression fix

- Phase: Hotfix outside planned UI refinement work
- Files changed:
  - vercel.json
- Decision:
  - Removed the global `X-Frame-Options: DENY` header because it was blocking Firebase Auth's same-origin `/__/auth/*` helper iframe on staging and causing Google sign-in to fail with `auth/popup-closed-by-user`.
  - Retained the other low-risk security headers (`X-Content-Type-Options`, `Referrer-Policy`) so staging is unblocked immediately without touching app auth logic.
- Why:
  - The live console error still showed `Refused to display 'https://staging.fitmacros.app/' in a frame because it set 'X-Frame-Options' to 'deny'`, which means the deployed environment was still serving the blocking header.
  - This is an infrastructure/header regression, not a composer or screen-level bug.
- Next session:
  - Confirm Google sign-in works again on staging.
  - Reintroduce clickjacking protection later with route-safe scoping or CSP `frame-ancestors` that does not break Firebase Auth helper flows.
