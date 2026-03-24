import {
  browserLocalPersistence,
  browserPopupRedirectResolver,
  browserSessionPersistence,
  connectAuthEmulator,
  indexedDBLocalPersistence,
  initializeAuth,
} from 'firebase/auth';
import { initializeApp } from 'firebase/app';
import { connectFunctionsEmulator, getFunctions } from 'firebase/functions';
import {
  connectFirestoreEmulator,
  initializeFirestore,
  setLogLevel,
} from 'firebase/firestore';
import { assertRuntimeConfig } from '../config/runtimeConfig';

const config = assertRuntimeConfig();
const firebaseConfig = config.firebase.config;
const app = initializeApp(firebaseConfig);

if (config.firebase.logLevel === 'debug') {
  setLogLevel('debug');
}

export const auth = initializeAuth(app, {
  persistence: [
    indexedDBLocalPersistence,
    browserLocalPersistence,
    browserSessionPersistence,
  ],
  popupRedirectResolver: browserPopupRedirectResolver,
});

export const functions = getFunctions(app, config.firebase.functionsRegion);
export const db = initializeFirestore(app, {
  ignoreUndefinedProperties: true,
});

if (config.firebase.useEmulators) {
  const emulatorKey = '__fitmacrosFirebaseEmulatorsConnected__';

  if (!globalThis[emulatorKey]) {
    connectAuthEmulator(
      auth,
      `http://${config.firebase.emulatorHost}:${config.firebase.authEmulatorPort}`,
      { disableWarnings: true }
    );

    connectFirestoreEmulator(
      db,
      config.firebase.emulatorHost,
      config.firebase.firestoreEmulatorPort
    );

    connectFunctionsEmulator(
      functions,
      config.firebase.emulatorHost,
      config.firebase.functionsEmulatorPort
    );

    globalThis[emulatorKey] = true;
  }
}

export const firebasePublicConfig = firebaseConfig;
export const appRuntimeConfig = config;
export default app;
