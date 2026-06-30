import { initializeApp } from 'firebase/app';
import {
  browserLocalPersistence,
  browserSessionPersistence,
  connectAuthEmulator,
  getAuth,
  indexedDBLocalPersistence,
  initializeAuth,
} from 'firebase/auth';
import { connectFunctionsEmulator, getFunctions } from 'firebase/functions';
import { getStorage } from 'firebase/storage';
import {
  connectFirestoreEmulator,
  initializeFirestore,
  setLogLevel,
} from 'firebase/firestore/lite';
import { assertRuntimeConfig } from '../config/runtimeConfig';
import { getIsCapacitorNativeContext } from '../pwa/isPwaContext';

const config = assertRuntimeConfig();
const firebaseConfig = config.firebase.config;
const app = initializeApp(firebaseConfig);

setLogLevel(config.firebase.logLevel === 'debug' ? 'debug' : 'silent');

function createAuthClient(firebaseApp) {
  if (typeof window === 'undefined') {
    return getAuth(firebaseApp);
  }

  try {
    const persistence = getIsCapacitorNativeContext()
      ? [indexedDBLocalPersistence, browserLocalPersistence]
      : [indexedDBLocalPersistence, browserLocalPersistence, browserSessionPersistence];

    return initializeAuth(firebaseApp, {
      persistence,
    });
  } catch {
    return getAuth(firebaseApp);
  }
}

export const auth = createAuthClient(app);
export const functions = getFunctions(app, config.firebase.functionsRegion);
export const storage = getStorage(app);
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
