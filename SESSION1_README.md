# Session 1 Patches — FitMacros Audit Fixes

## What's Included

| # | Fix | Files | Risk |
|---|-----|-------|------|
| 1 | **Content Security Policy header** | `vercel.json` | Low — deploy and test Google login, Stripe, AdSense, Sentry still work |
| 2 | **Firestore composite indexes** | `firebase.indexes.json` | None — additive, deploy with `firebase deploy --only firestore:indexes` |
| 3 | **og:image + twitter:image meta tags** | `index.html` | None — additive meta tags |
| 4 | **Structured data (JSON-LD)** | `index.html` (static), `src/lib/seo/structuredData.js` (dynamic), `src/lib/hooks/useDocumentMetadata.js` | None — additive, invisible to users |
| 5 | **Client-side write throttle** | `src/lib/network/writeThrottle.js` (new), `src/lib/network/writeThrottle.test.js` (new), `src/lib/network/resilientFirestore.js` (patched) | Low — all writes go through resilientFirestore, so this guards everything. Test: rapid food logging still works |
| 6 | **ESLint no-console rule** | `eslint.config.js` | None — lint-only, does not affect runtime |
| 7 | **OG image generator** | `scripts/generate-og-image.mjs` | None — build-time script, not deployed |
| 8 | **Permissions-Policy header** | `vercel.json` (included in fix 1) | None — additive security header |

## How to Apply

### Replace these files (full file replacement):
```
vercel.json                          ← replaces root vercel.json
firebase.indexes.json                ← replaces root firebase.indexes.json
index.html                           ← replaces root index.html
eslint.config.js                     ← replaces root eslint.config.js
src/lib/hooks/useDocumentMetadata.js ← replaces existing file
src/lib/network/resilientFirestore.js ← replaces existing file
```

### Add these new files:
```
src/lib/network/writeThrottle.js      ← NEW file
src/lib/network/writeThrottle.test.js ← NEW file
src/lib/seo/structuredData.js         ← NEW file
scripts/generate-og-image.mjs         ← NEW file
```

## Testing Checklist

After deploying, verify:

- [ ] Google Sign-In still works (popup and redirect)
- [ ] Landing page loads without console CSP errors
- [ ] AdSense ads still render (check dashboard, history)
- [ ] Sentry errors still report (trigger a test error)
- [ ] Google Analytics still tracks (check GA4 real-time)
- [ ] Google Fonts (Inter) still loads
- [ ] Stripe checkout flow still works (test premium upgrade)
- [ ] Rapid food logging (5+ entries in 10 seconds) still works
- [ ] `firebase deploy --only firestore:indexes` succeeds
- [ ] Run `npm run lint` — no new lint errors
- [ ] Run `npm test` — all existing tests pass plus new writeThrottle tests
- [ ] Check page source on landing page: JSON-LD script tag present
- [ ] Share a link on Slack/Twitter/LinkedIn — preview card should show (once og-image.png exists)
- [ ] Check response headers in DevTools Network tab: CSP and Permissions-Policy present

## OG Image

The `index.html` references `/og-image.png`. You need to either:
1. Run `node scripts/generate-og-image.mjs` to get an SVG, then convert to PNG
2. Or create a proper 1200x630 branded PNG and save as `public/og-image.png`

## CSP Troubleshooting

If anything breaks after deploying the CSP header:
1. Open browser DevTools → Console
2. Look for `Refused to load` or `Blocked by Content-Security-Policy` errors
3. The error will tell you exactly which domain needs to be whitelisted
4. Add that domain to the appropriate directive in vercel.json
5. Re-deploy

The CSP is set to **enforce** mode. If you want to test first without breaking anything:
- Change `Content-Security-Policy` to `Content-Security-Policy-Report-Only` in vercel.json
- Deploy, check for violations in console
- Once clean, switch back to `Content-Security-Policy`

## Firestore Indexes

After copying `firebase.indexes.json`, deploy indexes separately:
```bash
firebase deploy --only firestore:indexes
```
Index creation takes 1-5 minutes. Monitor progress in Firebase Console → Firestore → Indexes.
