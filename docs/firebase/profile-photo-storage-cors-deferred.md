# Profile photo Firebase Storage CORS follow-up

**Status:** deferred

**Priority order:** Simulator redesign comes first. Return to this setup after the Simulator redesign pass is complete.

## Current issue

Profile photo upload/preview is implemented in the app, but browser access to the Firebase Storage avatar object can fail from WebContainer/preview origins with a CORS preflight error similar to:

```text
Access to XMLHttpRequest at 'https://firebasestorage.googleapis.com/...' from origin 'https://...webcontainer.io' has been blocked by CORS policy: Response to preflight request doesn't pass access control check.
```

This is not a React layout issue and cannot be solved by Firestore rules alone. Firebase Storage browser access requires the Storage bucket CORS configuration to allow the app origins used for preview, staging, and production.

## What is already in the repo

The app-side profile photo work is already present:

- optimized profile image generation before upload
- Firebase Storage profile photo upload path
- owner-only Storage rules for profile photo read/write/delete
- profile document stores only the profile photo reference/path
- quiet photo save/remove behavior in the Profile screen

## What remains outside the repo

The Firebase Storage bucket still needs a CORS configuration applied from Google Cloud/Firebase tooling. This is an environment setup step, not a normal source-code deployment step.

## Deferred setup steps

When ready to finish profile photo save/read validation, apply a CORS config to the Firebase Storage bucket.

Example temporary development CORS file:

```json
[
  {
    "origin": ["*"],
    "method": ["GET", "HEAD", "POST", "PUT", "DELETE", "OPTIONS"],
    "responseHeader": ["Content-Type", "Authorization", "x-goog-*"],
    "maxAgeSeconds": 3600
  }
]
```

Apply with Google Cloud Shell, replacing the bucket name:

```bash
gcloud storage buckets update gs://YOUR_BUCKET_NAME --cors-file=cors.json
```

Verification command:

```bash
gcloud storage buckets describe gs://YOUR_BUCKET_NAME --format="json(cors_config)"
```

## Production tightening

The temporary `origin: ["*"]` setup is convenient for changing WebContainer preview URLs. Before production launch, replace it with explicit allowed origins such as:

- `https://fitmacros.app`
- `https://staging.fitmacros.app`
- any active preview/staging domain that must upload or read profile photos

## Do not forget

Do this after the Simulator redesign, then retest:

1. choose photo
2. take photo
3. remove photo
4. refresh app and confirm the saved avatar loads
5. confirm no Firebase Storage CORS errors in DevTools
