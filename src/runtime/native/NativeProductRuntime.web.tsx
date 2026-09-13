import type { PropsWithChildren } from 'react';

/**
 * Web-safe counterpart for the native protected runtime.
 *
 * Expo Router evaluates route modules while producing the web route manifest and
 * static export. Keeping a web counterpart here prevents that evaluation from
 * loading RevenueCat, RNFirebase Analytics, or Crashlytics native providers.
 * The actual web protected runtime remains owned by AuthenticatedSessionRuntime.web.
 */
export default function NativeProductRuntime({ children }: PropsWithChildren) {
  return children;
}
