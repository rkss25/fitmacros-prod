# Phase 2M Maestro flows

These are the repository-owned high-level native smoke flows required by the Phase 2 testing strategy.

## Runtime

Use the **development** application (`app.fitmacros.app.dev`, scheme `fitmacros-dev`) on an installed iOS Simulator or Android emulator/device.

The auth-entry flow deliberately clears application state and verifies only the signed-out authentication surface. It does not automate Google, Apple, Facebook, or magic-link credentials.

The authenticated suite deliberately does **not** contain a production auth bypass. It also contains a camera-permission fallback smoke that denies and then restores camera permission without requiring real barcode/meal backend results, plus an Android airplane-mode shell/relaunch smoke. Maestro airplane mode has no effect on iOS, so full cross-platform network-loss mutation/recovery still belongs to the manual/device matrix. Before running it, sign in to the development build with the dedicated test account and leave that session persisted on the target simulator/device.

## Commands

```bash
npm run native:e2e:maestro:auth-entry
npm run native:e2e:maestro:authenticated
```

Run the authenticated suite only after the development build is installed, Metro/dev-client is available when required, and the test account is signed in. Provider/store/camera/notification permission cases still require the Phase 2M manual/device matrix because their system dialogs and external account state cannot be made deterministic through a repository-only test flow.
