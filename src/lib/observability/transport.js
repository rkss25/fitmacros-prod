import { runtimeConfig } from '../config/runtimeConfig';
import { buildObservabilityContext } from './context';
import { captureObservabilityRecord } from './sentry';

const OBSERVABILITY_RECORDS_KEY = '__fitmacrosObservabilityRecords';
const MAX_OBSERVABILITY_RECORDS = 1000;

function getRecordStore() {
  if (typeof window === 'undefined') {
    return [];
  }

  if (!Array.isArray(window[OBSERVABILITY_RECORDS_KEY])) {
    window[OBSERVABILITY_RECORDS_KEY] = [];
  }

  return window[OBSERVABILITY_RECORDS_KEY];
}

function persistRecord(record) {
  const store = getRecordStore();
  store.push(record);

  if (store.length > MAX_OBSERVABILITY_RECORDS) {
    store.splice(0, store.length - MAX_OBSERVABILITY_RECORDS);
  }
}

function buildTransportUrl() {
  return String(runtimeConfig.observability.ingestUrl || '').trim();
}

function canUseBeaconTransport() {
  return (
    typeof navigator !== 'undefined' &&
    typeof navigator.sendBeacon === 'function'
  );
}

function canUseFetchTransport() {
  return typeof fetch === 'function';
}

function sendWithBeacon(url, payload) {
  const body = JSON.stringify(payload);
  const blob = new Blob([body], {
    type: 'application/json',
  });

  return navigator.sendBeacon(url, blob);
}

function getCurrentOrigin() {
  if (typeof window === 'undefined') {
    return '';
  }

  return String(window.location?.origin || '').trim();
}

function isCrossOriginTransportUrl(url) {
  const currentOrigin = getCurrentOrigin();

  if (!url || !currentOrigin) {
    return false;
  }

  try {
    return new URL(url, currentOrigin).origin !== currentOrigin;
  } catch {
    return false;
  }
}

function sendWithFetch(url, payload) {
  void fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
    keepalive: true,
    credentials: 'omit',
  }).catch(() => {
    // Never block the app because telemetry delivery failed.
  });
}

function sendToRemoteSink(record) {
  const transportUrl = buildTransportUrl();

  if (!transportUrl) {
    return false;
  }

  const crossOriginTransport = isCrossOriginTransportUrl(transportUrl);

  if (!crossOriginTransport && canUseBeaconTransport()) {
    try {
      return sendWithBeacon(transportUrl, record);
    } catch {
      // Fall through to fetch.
    }
  }

  if (canUseFetchTransport()) {
    sendWithFetch(transportUrl, record);
    return true;
  }

  return false;
}

export function publishObservabilityRecord(type, payload = {}, context = {}) {
  const record = {
    type: String(type || 'unknown').trim() || 'unknown',
    payload,
    context: buildObservabilityContext(context),
    recordedAt: new Date().toISOString(),
  };

  persistRecord(record);
  sendToRemoteSink(record);
  captureObservabilityRecord(record);

  return record;
}

export function getObservabilityRecords(type = null) {
  const records = [...getRecordStore()];

  if (!type) {
    return records;
  }

  return records.filter((record) => record.type === type);
}

// FILE: /src/lib/observability/transport.js
