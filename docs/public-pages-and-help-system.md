# FitMacros public pages and help system

This package keeps login on the landing experience instead of moving it to a separate route-first login page.

## Route model

Public pages:
- `/` signed-out landing with embedded login
- `/about`
- `/careers`
- `/contact`
- `/faq`
- `/support`
- `/troubleshooting`
- `/delete-account`
- `/status`
- `/terms`
- `/privacy`

Authenticated app:
- continues through the existing app shell flow
- More screen now exposes Help and Company & legal entries that open the same public pages

## Safety decisions

- No router migration
- No auth-flow redesign
- No onboarding-flow redesign
- No billing-flow change
- Public pages use a shared layout so they stay visually consistent and easy to maintain
