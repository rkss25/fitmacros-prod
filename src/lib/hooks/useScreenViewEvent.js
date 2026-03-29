import { useEffect, useRef } from 'react';

import { trackEvent } from '../observability/analytics';

const STRICT_MODE_DEDUPE_WINDOW_MS = 150;
const recentScreenEventCache = new Map();

function buildScreenEventKey(eventName, dedupeKey, payload) {
  const resolvedKey = dedupeKey || payload?.pathname || 'screen_view_event';
  return `${eventName}:${resolvedKey}`;
}

function hasRecentStrictModeDuplicate(eventKey, dedupeWindowMs) {
  const now = Date.now();
  const lastTrackedAt = recentScreenEventCache.get(eventKey) || 0;

  if (now - lastTrackedAt < dedupeWindowMs) {
    return true;
  }

  recentScreenEventCache.set(eventKey, now);
  return false;
}

export default function useScreenViewEvent({
  eventName,
  payload = {},
  dedupeKey,
  dedupeWindowMs = STRICT_MODE_DEDUPE_WINDOW_MS,
}) {
  const hasFiredForMountRef = useRef(false);
  const payloadRef = useRef(payload);
  payloadRef.current = payload;

  useEffect(() => {
    if (!eventName || hasFiredForMountRef.current) {
      return;
    }

    const eventKey = buildScreenEventKey(
      eventName,
      dedupeKey,
      payloadRef.current
    );

    if (hasRecentStrictModeDuplicate(eventKey, dedupeWindowMs)) {
      hasFiredForMountRef.current = true;
      return;
    }

    hasFiredForMountRef.current = true;
    trackEvent(eventName, payloadRef.current);
  }, [dedupeKey, dedupeWindowMs, eventName]);
}
