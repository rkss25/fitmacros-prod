import { analyticsEvents } from './eventCatalog';
import { trackEvent } from './analytics';
import { logError } from './logger';
import {
  getObservabilityRecords,
  publishObservabilityRecord,
} from './transport';

export function serializeError(error) {
  if (!error) {
    return {
      name: 'UnknownError',
      message: 'Unknown error',
      stack: '',
    };
  }

  return {
    name: error.name || 'Error',
    message: error.message || 'Unknown error',
    stack: error.stack || '',
  };
}

export function reportError(error, context = {}) {
  const serializedError = serializeError(error);
  const errorEntry = {
    ...serializedError,
    context,
    timestamp: new Date().toISOString(),
  };

  publishObservabilityRecord('error', errorEntry, {
    area: context.area || 'unknown',
    action: context.action || 'unknown',
  });
  logError(serializedError.message, {
    ...context,
    errorName: serializedError.name,
    stack: serializedError.stack,
  });
  trackEvent(analyticsEvents.appError, {
    errorName: serializedError.name,
    errorMessage: serializedError.message,
    area: context.area || 'unknown',
    action: context.action || 'unknown',
  });

  return errorEntry;
}

export function getReportedErrors() {
  return getObservabilityRecords('error').map((record) => record.payload);
}

// FILE: /src/lib/observability/errorReporter.js