import { useEffect } from 'react';

import { trackEvent } from '../observability/analytics';

const RECENT_EVENT_WINDOW_MS = 1000;
const recentScreenEventTimestamps = new Map();

function buildRecentEventKey(eventName, dedupeKey) {
  return `${eventName}:${dedupeKey}`;
}

function shouldSkipRecentDuplicate(eventName, dedupeKey, dedupeWindowMs) {
  const recentEventKey = buildRecentEventKey(eventName, dedupeKey);
  const now = Date.now();
  const lastTrackedAt = recentScreenEventTimestamps.get(recentEventKey) || 0;

  if (now - lastTrackedAt < dedupeWindowMs) {
    return true;
  }

  recentScreenEventTimestamps.set(recentEventKey, now);
  return false;
}

export default function useScreenViewEvent({
  eventName,
  payload = {},
  dedupeKey,
  dedupeWindowMs = RECENT_EVENT_WINDOW_MS,
}) {
  useEffect(() => {
    if (!eventName) {
      return;
    }

    const resolvedDedupeKey =
      dedupeKey || payload.pathname || 'screen_view_event';

    if (
      shouldSkipRecentDuplicate(eventName, resolvedDedupeKey, dedupeWindowMs)
    ) {
      return;
    }

    trackEvent(eventName, payload);
  }, [dedupeKey, dedupeWindowMs, eventName, payload]);
}
