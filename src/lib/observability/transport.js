import { runtimeConfig } from '../config/runtimeConfig';
import { buildObservabilityContext } from './context';
import { captureConfiguredObservabilityRecord } from '../../platform/observability/observabilitySink';

const OBSERVABILITY_RECORDS_KEY = '__fitmacrosObservabilityRecords';
const MAX_OBSERVABILITY_RECORDS = 1000;
const REMOTE_THROTTLE_WINDOW_MS = 60 * 1000;
const REMOTE_THROTTLE_LIMIT_PER_KEY = 10;
const REMOTE_THROTTLE_MAX_KEYS = 250;
const remoteThrottleBuckets = new Map();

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

function pruneRemoteThrottleBuckets(nowMs = Date.now()) {
  for (const [key, bucket] of remoteThrottleBuckets.entries()) {
    if (!bucket || nowMs - Number(bucket.windowStartedAt || 0) > REMOTE_THROTTLE_WINDOW_MS * 2) {
      remoteThrottleBuckets.delete(key);
    }
  }

  if (remoteThrottleBuckets.size <= REMOTE_THROTTLE_MAX_KEYS) {
    return;
  }

  const excess = remoteThrottleBuckets.size - REMOTE_THROTTLE_MAX_KEYS;
  let removed = 0;
  for (const key of remoteThrottleBuckets.keys()) {
    remoteThrottleBuckets.delete(key);
    removed += 1;
    if (removed >= excess) break;
  }
}

function buildRemoteThrottleKey(record = {}) {
  const type = String(record.type || 'unknown').trim().toLowerCase() || 'unknown';
  const route = String(record.context?.route || record.payload?.route || '').trim().slice(0, 120) || 'unknown_route';
  const message = String(record.payload?.message || record.payload?.name || '').trim().slice(0, 160) || 'unknown_message';
  return `${type}|${route}|${message}`;
}

function shouldThrottleRemoteRecord(record = {}) {
  const nowMs = Date.now();
  pruneRemoteThrottleBuckets(nowMs);
  const key = buildRemoteThrottleKey(record);
  const current = remoteThrottleBuckets.get(key);

  if (!current || nowMs - Number(current.windowStartedAt || 0) > REMOTE_THROTTLE_WINDOW_MS) {
    remoteThrottleBuckets.set(key, { windowStartedAt: nowMs, count: 1 });
    return false;
  }

  current.count = Number(current.count || 0) + 1;
  remoteThrottleBuckets.set(key, current);
  return current.count > REMOTE_THROTTLE_LIMIT_PER_KEY;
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

  if (!shouldThrottleRemoteRecord(record)) {
    sendToRemoteSink(record);
    captureConfiguredObservabilityRecord(record);
  }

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
