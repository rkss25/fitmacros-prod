# Release workflow

Classify a changed file set first:

```bash
npm run release:plan -- --git
```

Run the validation appropriate to the change:

```bash
npm run validate
npm run release:validate
npm run web:build
npm run web:preview
```

`release:plan` may identify Vercel, Firebase, native-binary, dependency-install, or EAS Update candidates. Classification is not authorization: never deploy, publish an OTA update, create a store build, or modify Firebase without explicit approval and real target-environment evidence.

When Firebase configuration, Functions, Firestore rules, or indexes change, use the repository-owned deployment scripts only after review and authorization. When a production web release is authorized, build Expo static web output to `dist` and verify the target Vercel environment. Native development is deferred; future native release work begins with a fresh audit.

Handoff records exact changed files, local checks, deployment needs, and unresolved risks. It does not claim external success without evidence.
