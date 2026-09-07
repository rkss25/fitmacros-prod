export const NATIVE_FIREBASE_PROVIDER = 'react-native-firebase';

export const NATIVE_FIREBASE_MODULE_PLAN = Object.freeze({
  app: '@react-native-firebase/app',
  auth: '@react-native-firebase/auth',
  firestore: '@react-native-firebase/firestore',
  functions: '@react-native-firebase/functions',
  storage: '@react-native-firebase/storage',
} as const);

export const NATIVE_FIREBASE_PHASE1D_SCOPE = Object.freeze({
  liveProviderInstalled: false,
  liveProviderRequiredForCurrentConsumers: false,
  compileContractAvailable: true,
  phase2CompletesProviderFlows: true,
} as const);
