# FitMacros public website foundation

## Scope

This implementation adds the initial public website surface and public route handling without refactoring the authenticated application shell.

## Public routes added

- `/` - landing page for signed-out visitors
- `/login` - login screen path for signed-out users
- `/about`
- `/faq`
- `/support`
- `/troubleshooting`
- `/delete-account`
- `/status`
- `/terms`
- `/privacy`

## Safety model

- Existing authenticated app functionality remains intact.
- Existing onboarding flow remains intact.
- Existing legal pages remain intact.
- Public pages are additive and mostly static.
- No router library was introduced.
- `App.jsx` still controls rendering with pathname checks, but now resolves public pages before the authenticated shell.

## Important launch behavior

- Signed-out users visiting `/` see the landing page.
- Signed-out users visiting `/login` see the existing login screen.
- Signed-in users continue into the app shell at `/` to avoid breaking the current working app entry behavior.
- Public informational pages remain accessible as standalone routes.

## Validation

After replacement, validate:

- `npm run lint`
- `npm run test`
- `npm run build`
- signed-out `/` landing page
- signed-out `/login`
- public pages open directly
- signed-in `/` still reaches the app shell
- signed-in onboarding flow remains intact when profile setup is incomplete
