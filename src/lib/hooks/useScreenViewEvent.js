import { useEffect, useRef } from 'react';

import { trackEvent } from '../observability/analytics';

const strictModeWindowByKey = new Map();
const STRICT_MODE_REMOUNT_WINDOW_MS = 150;

export default function useScreenViewEvent(eventName, payload, options = {}) {
  const key = options.key || `${eventName}:${payload?.pathname || 'screen'}`;
  const payloadRef = useRef(payload);
  payloadRef.current = payload;

  useEffect(() => {
    const now = Date.now();
    const lastFiredAt = strictModeWindowByKey.get(key);

    if (typeof lastFiredAt === 'number' && now - lastFiredAt < STRICT_MODE_REMOUNT_WINDOW_MS) {
      return;
    }

    strictModeWindowByKey.set(key, now);
    trackEvent(eventName, payloadRef.current || {});
  }, [eventName, key]);
}
