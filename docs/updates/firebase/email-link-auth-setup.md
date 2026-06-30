# Email magic-link auth setup

This guide covers the external Firebase setup required for the repo-side email magic-link implementation.

## What the repo now supports

The sign-in page can now:

- request a Firebase email sign-in link from the existing email field and deliver it through the fitmacros Resend template
- keep a sent/resend state on the Sign In page
- complete sign-in automatically when the user returns with a valid email link and the email is still stored locally
- ask the user to re-enter the same email when the return link is valid but the local pending email is unavailable
- track the provider as `email_link`
- keep `linkDomain` optional and omit it for Firebase default domains

## Firebase Console setup checklist

1. Open Firebase Console.
2. Select the fitmacros Firebase project.
3. Go to **Authentication**.
4. Open **Sign-in method**.
5. Enable the **Email/Password** provider.
6. Enable **Email link / passwordless sign-in** under that provider.
7. Save the provider settings.
8. Go to **Authentication → Settings → Authorized domains**.
9. Confirm every app domain used for login is authorized, including local/staging/production domains as needed.
10. Keep the Firebase email-link provider enabled, but use the Resend-backed Cloud Function for branded delivery.
11. Leave `VITE_FIREBASE_EMAIL_LINK_DOMAIN` empty unless you have configured a custom Firebase Hosting link domain.
12. Deploy the updated repo and Firebase Function.
13. Test with a real email address on the deployed domain.

## Required domains

The email link uses the current site origin and returns the user to `/login`. Installed PWA requests mark the return URL as `/login?source=pwa_email_link`; native test requests mark it as `/login?source=native_email_link`. The return domain must be allowed in Firebase Authentication authorized domains before Firebase will accept the action URL.

Examples to verify before production testing:

- `localhost` for local development, if needed
- staging domain, if used
- `fitmacros.app`
- any `www` or Vercel preview domains you intentionally support


## Email link domain

Firebase email-link `ActionCodeSettings` can support an explicit `linkDomain`, but leave `VITE_FIREBASE_EMAIL_LINK_DOMAIN` empty unless you have configured a custom Firebase Hosting link domain.

Do not set `VITE_FIREBASE_EMAIL_LINK_DOMAIN` to default Firebase domains such as `PROJECT_ID.firebaseapp.com` or `PROJECT_ID.web.app`; Firebase rejects those values when they are passed manually as `linkDomain`. The app guards against those default domains and omits `linkDomain` so Firebase can auto-select the default.

Do not use `dynamicLinkDomain`; Firebase marks it as deprecated for email-link action settings.

For the current web/PWA flow, the return URL still points back to the current app origin at `/login` with an optional source marker, and that return domain must remain in Firebase Authentication authorized domains. The PWA manifest also prefers navigating an existing installed PWA client when supported. Native Apple/Android link handling is separate and should be configured later only if fitmacros ships native apps.


## Resend-backed branded delivery

fitmacros now sends the magic-link email through a Firebase Cloud Function and Resend instead of relying on Firebase's hidden/default passwordless email content. Firebase Auth still owns the one-time sign-in link and completion flow, but Resend owns the delivered email template.

Current send flow:

1. The Sign In page posts the email and current `/login` return URL to `requestEmailSignInLink`, adding a source marker for installed PWA/native test contexts.
2. The Cloud Function validates the email and return URL against the configured allowed origins.
3. The Cloud Function rate-limits magic-link requests.
4. Firebase Admin Auth generates the one-time email sign-in link.
5. Resend sends the existing fitmacros-branded HTML/plain-text email to the user.
6. The user opens the link and the existing web app completion flow signs the user in.

Required Functions configuration:

- `RESEND_API_KEY` secret must be configured for Firebase Functions.
- `RESEND_FROM_EMAIL` must be a verified Resend sender, for example `hello@fitmacros.app`.
- `RESEND_TO_EMAIL` should remain configured for existing support/internal delivery helpers.
- `PUBLIC_ALLOWED_ORIGINS` or `PUBLIC_SUBMISSION_ALLOWED_ORIGINS` must include the domains allowed to request magic links, such as `https://staging.fitmacros.app` and production domains.
- Optional: `MAGIC_LINK_RATE_LIMIT_WINDOW_MS` can tune the server-side rate-limit window. The default remains two minutes. The limiter is email-aware, so a different email can request its own link while the same email waits.

Security notes:

- The Cloud Function never returns the generated sign-in link to the browser.
- The Cloud Function logs safe metadata only and does not log the raw magic link.
- Repeated requests for the same email return structured retry timing so the Sign In page can show the remaining wait time.
- The frontend still stores the pending email locally only to complete same-device sign-in.
- If local pending email is unavailable, the user must re-enter the same email to complete sign-in.

## Test checklist

1. Visit `/login`.
2. Enter a valid email address.
3. Click **Continue with email**.
4. Confirm the button changes to **Resend email in 2:00** and a check-email message appears.
5. Open the received email on the same browser first.
6. Confirm the user signs in and continues through the existing auth/onboarding flow.
7. Open another link test where local storage is unavailable or cleared.
8. Confirm the Sign In page asks for the same email to finish sign-in.
9. From an installed PWA, request an email link and confirm supported browsers return to the installed app window or, where the platform opens a browser tab, the login page still supports finishing with the same email.
10. Confirm Google and Facebook sign-in still work after email-link setup.

## Notes

- No secrets are stored in the repo.
- The repo does not configure Firebase Console settings automatically.
- Email link delivery depends on Firebase Auth provider configuration, authorized domains, Firebase Functions deployment, and Resend secrets.
- Only configure `linkDomain` after adding a custom Firebase Hosting link domain.
