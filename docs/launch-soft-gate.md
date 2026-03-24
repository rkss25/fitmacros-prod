# Soft Launch Gate

FitMacros can proceed to a cautious soft launch when all of the following are true:

- lint passes
- unit tests pass
- Firestore rules tests pass
- production build passes
- billing Functions tests pass
- observability ingest is configured in production
- Stripe secrets are managed outside source control
- mobile web smoke checks are complete on iPhone Safari and Android Chrome

## Manual sign-off flows
- login
- dashboard
- quick log
- templates
- recurring / auto-log
- history edits
- premium upgrade
- logout / relogin

## Launch-day watch items
- auth failures
- write failures
- checkout failures
- webhook failures
- premium sync delays after checkout
- repeated mobile viewport complaints
