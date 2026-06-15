# fitmacros auth provider setup

## Current implementation

fitmacros supports three public sign-in options through Firebase Authentication:

- Google provider sign-in.
- Facebook provider sign-in.
- Email magic-link sign-in for Yahoo, Outlook/Hotmail, iCloud, work emails, and other standard email addresses.

The implementation keeps the existing auth bootstrap, profile bootstrap, onboarding routing, and authenticated shell behavior intact. Provider-specific actions enter through the auth store and then continue through the existing Firebase auth observer.

## Facebook setup

Required console setup:

1. Create or use a Meta Developer app.
2. Add Facebook Login to the Meta app.
3. In Firebase Authentication, enable the Facebook provider.
4. Copy the Meta App ID and App Secret into the Firebase provider setup.
5. Copy Firebase's OAuth redirect URI into the Meta Facebook Login valid OAuth redirect URI list.
6. Confirm the app domain and privacy-policy URL in Meta.
7. Keep only the basic profile/email permission unless additional permissions are explicitly needed later.

Implementation notes:

- The UI renders `Continue with Facebook` as a real provider action.
- Firebase popup sign-in is used first.
- Popup-fragile/browser-blocked failures fall back to redirect using the same safe retry pattern as Google.
- Existing auth state handling decides whether the user goes to onboarding or the authenticated app.

## Email magic-link setup

Required console setup:

1. In Firebase Authentication, enable Email/Password.
2. Enable Email link sign-in / passwordless sign-in.
3. Add the deployed domains used by fitmacros to Firebase authorized domains.
4. Confirm `/login` works as the email action continue URL.
5. Optional later hardening: configure a custom auth email domain so Firebase emails use the fitmacros domain.

Magic-link user flow:

1. User opens `/login`.
2. User selects `Continue with email`.
3. User enters an email address.
4. Firebase sends a sign-in link to that email.
5. fitmacros stores the pending email locally on the same device so same-device completion is automatic.
6. User clicks the email link.
7. fitmacros opens `/login` with Firebase action parameters.
8. If the pending email is still available locally, fitmacros completes sign-in automatically.
9. If the user opened the link on another device/browser, fitmacros asks them to confirm the same email address.
10. Firebase completes sign-in, then the existing auth observer/profile bootstrap/onboarding gate continues unchanged.

## Cost note

Firebase email-link sign-in is part of Firebase Authentication. For normal Firebase Authentication usage, Google lists a no-cost tier up to 50K monthly active users; costs mainly become relevant if the project is using Firebase Authentication with Identity Platform beyond the free tier or if other Firebase services are consumed by signed-in users.

## Intentionally not changed

- No password sign-in was added.
- No forgot-password flow was added.
- No new onboarding routing was added.
- No authenticated screens were changed.
- No Firebase business data rules were changed.
