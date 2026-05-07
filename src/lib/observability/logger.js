import { runtimeConfig } from '../config/runtimeConfig';
import {
  getObservabilityRecords,
  publishObservabilityRecord,
} from './transport';

function shouldWriteToConsole(level, context = {}) {
  if (runtimeConfig.app.isProduction || typeof console === 'undefined') {
    return false;
  }

  if (context.forceConsole === true) {
    return true;
  }

  if (level === 'error') {
    return true;
  }

  return Boolean(runtimeConfig.observability.analyticsDebug);
}

function writeToConsole(level, entry) {
  if (!shouldWriteToConsole(level, entry.context)) {
    return;
  }

  const prefix = `[fitmacros:${level}]`;

  if (level === 'error' && typeof console.error === 'function') {
    console.error(prefix, entry.message, entry.context || {});
    return;
  }

  if (level === 'warn' && typeof console.warn === 'function') {
    console.warn(prefix, entry.message, entry.context || {});
    return;
  }

  if (typeof console.log === 'function') {
    console.log(prefix, entry.message, entry.context || {});
  }
}

export function createLogEntry(level, message, context = {}) {
  return {
    level,
    message,
    context,
    timestamp: new Date().toISOString(),
  };
}

export function logInfo(message, context = {}) {
  const entry = createLogEntry('info', message, context);
  publishObservabilityRecord('log', entry, {
    level: 'info',
  });
  writeToConsole('info', entry);
  return entry;
}

export function logWarn(message, context = {}) {
  const entry = createLogEntry('warn', message, context);
  publishObservabilityRecord('log', entry, {
    level: 'warn',
  });
  writeToConsole('warn', entry);
  return entry;
}

export function logError(message, context = {}) {
  const entry = createLogEntry('error', message, context);
  publishObservabilityRecord('log', entry, {
    level: 'error',
  });
  writeToConsole('error', entry);
  return entry;
}

export function getRecentLogs() {
  return getObservabilityRecords('log').map((record) => record.payload);
}

// FILE: /src/lib/observability/logger.js
