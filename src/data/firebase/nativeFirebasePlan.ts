export const NATIVE_FIREBASE_PROVIDER = 'react-native-firebase';

export const NATIVE_FIREBASE_MODULE_PLAN = Object.freeze({
  app: Object.freeze({
    provider: '@react-native-firebase/app',
    installed: true,
    ownership: 'native-sdk',
  }),
  auth: Object.freeze({
    provider: '@react-native-firebase/auth',
    installed: true,
    ownership: 'native-sdk',
  }),
  firestore: Object.freeze({
    provider: '@react-native-firebase/firestore',
    installed: true,
    ownership: 'native-sdk',
  }),
  functions: Object.freeze({
    provider: 'authenticated-https-functions',
    installed: false,
    candidateModule: '@react-native-firebase/functions',
    ownership: 'server-contract',
  }),
  storage: Object.freeze({
    provider: 'server-owned-storage-contracts',
    installed: false,
    candidateModule: '@react-native-firebase/storage',
    ownership: 'server-contract',
  }),
} as const);

export const NATIVE_FIREBASE_RUNTIME_SCOPE = Object.freeze({
  liveProviderInstalled: true,
  liveProviderRequiredForCurrentConsumers: true,
  compileContractAvailable: true,
  phase2ProviderFlowsActive: true,
  firestoreOfflinePersistenceOwner: 'native-firestore-sdk',
  functionsTransportRequiresNetwork: true,
  functionsDurableOfflineQueueEnabled: false,
} as const);

// Historical export retained for Phase 1D tests/docs that still import the original
// symbol. Its values now describe the current Phase 2 runtime truth rather than the
// pre-activation compile shell that existed when Phase 1D was first implemented.
export const NATIVE_FIREBASE_PHASE1D_SCOPE = NATIVE_FIREBASE_RUNTIME_SCOPE;
