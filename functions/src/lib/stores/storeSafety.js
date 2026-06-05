import { reportError } from '../observability/errorReporter';

export function safeSetStoreState(set, updater, context = {}) {
  try {
    set(updater);
    return true;
  } catch (error) {
    reportError(error, {
      area: 'store',
      action: 'safe_set_state',
      ...context,
    });
    return false;
  }
}
