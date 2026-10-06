# Release workflow

Classify a changed file set first:

```bash
npm run release:plan -- --git
```

Run validation appropriate to the change:

```bash
npm run validate
npm run release:validate
npm run web:build
npm run web:preview
```

Classification is not authorization: never deploy, publish OTA updates, create store builds, or modify Firebase without explicit approval and real target-environment evidence.

Modernization architecture is React Native first, but production native migration/release remains separately authorized. Native build, device, EAS, store, and cutover claims require current target-environment evidence.

Handoff records exact changed files, source checks, deployment needs, and unresolved risks. It does not claim external success without evidence.
