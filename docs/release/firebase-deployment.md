# Firebase deployment

Use the repo-owned scripts; do not recreate deployment commands from memory.

Backend deploy:

```bash
bash scripts/deploy-firebase-backend.sh fitmacros-219b1
```

Full Firebase deploy:

```bash
bash scripts/deploy-firebase-full.sh fitmacros-219b1
```

The full script deploys Functions, Firestore rules, Firestore indexes, and Storage rules. Both scripts require Node 22+, use Firebase CLI 15.23.0, reject internal-registry lockfiles, install Functions dependencies from the committed lockfile, and run Functions tests before deployment.

For coupled frontend/backend releases, deploy Firebase successfully before releasing the dependent Vercel frontend.
