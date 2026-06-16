# Email magic-link auth setup

This guide covers the external Firebase setup required for the repo-side email magic-link implementation.

## What the repo now supports

The sign-in page can now:

- send a Firebase email sign-in link from the existing email field
- keep a sent/resend state on the Sign In page
- complete sign-in automatically when the user returns with a valid email link and the email is still stored locally
- ask the user to re-enter the same email when the return link is valid but the local pending email is unavailable
- track the provider as `email_link`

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
10. Review the email template used for sign-in links.
11. Deploy the updated repo.
12. Test with a real email address on the deployed domain.

## Required domains

The email link uses the current site origin and returns the user to `/login`. The return domain must be allowed in Firebase Authentication authorized domains before Firebase will accept the action URL.

Examples to verify before production testing:

- `localhost` for local development, if needed
- staging domain, if used
- `fitmacros.app`
- any `www` or Vercel preview domains you intentionally support

## Test checklist

1. Visit `/login`.
2. Enter a valid email address.
3. Click **Continue with email**.
4. Confirm the button changes to **Resend email** and a check-email message appears.
5. Open the received email on the same browser first.
6. Confirm the user signs in and continues through the existing auth/onboarding flow.
7. Open another link test where local storage is unavailable or cleared.
8. Confirm the Sign In page asks for the same email to finish sign-in.
9. Confirm Google and Facebook sign-in still work after email-link setup.

## Notes

- No secrets are stored in the repo.
- The repo does not configure Firebase Console settings automatically.
- Email link delivery depends on Firebase Auth provider configuration and authorized domains.
