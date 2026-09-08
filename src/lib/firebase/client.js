import { initializeApp } from 'firebase/app';
import {
  browserLocalPersistence,
  browserPopupRedirectResolver,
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
import { readClientEnvironment } from '../../runtime/config/clientEnvironment';
import { getIsCapacitorNativeContext } from '../pwa/isPwaContext';

const config = assertRuntimeConfig();
const firebaseConfig = config.firebase.config;
const app = initializeApp(firebaseConfig);

setLogLevel(config.firebase.logLevel === 'debug' ? 'debug' : 'silent');

function isFirebaseAuthTestRuntime() {
  const environment = readClientEnvironment();
  const mode = String(environment.MODE || '').toLowerCase();
  const vitestFlag = String(environment.VITEST || '').toLowerCase();

  return mode === 'test' || vitestFlag === 'true';
}

export function createAuthClient(
  firebaseApp,
  { isTestRuntime = isFirebaseAuthTestRuntime() } = {}
) {
  if (isTestRuntime || typeof window === 'undefined') {
    return getAuth(firebaseApp);
  }

  try {
    if (getIsCapacitorNativeContext()) {
      return initializeAuth(firebaseApp, {
        persistence: [indexedDBLocalPersistence, browserLocalPersistence],
      });
    }

    return initializeAuth(firebaseApp, {
      persistence: [
        indexedDBLocalPersistence,
        browserLocalPersistence,
        browserSessionPersistence,
      ],
      popupRedirectResolver: browserPopupRedirectResolver,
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
