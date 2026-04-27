import { useEffect, useRef, useState } from 'react';

import {
  ensureTurnstileScriptLoaded,
  getTurnstileSiteKey,
  isTurnstileConfiguredOnClient,
} from '../lib/publicBotProtection';

export default function PublicBotProtection({ action = 'public_submit', onTokenChange = null, resetSignal = 0 }) {
  const containerRef = useRef(null);
  const widgetIdRef = useRef(null);
  const [loadError, setLoadError] = useState('');
  const siteKey = getTurnstileSiteKey();
  const isConfigured = isTurnstileConfiguredOnClient();

  useEffect(() => {
    let cancelled = false;

    async function mountWidget() {
      if (!isConfigured || !containerRef.current) return;

      const loaded = await ensureTurnstileScriptLoaded();
      if (cancelled || !loaded || !window.turnstile || !containerRef.current) {
        if (!cancelled && isConfigured) setLoadError('Bot protection could not be loaded. Please refresh and try again.');
        return;
      }

      if (widgetIdRef.current !== null) return;

      widgetIdRef.current = window.turnstile.render(containerRef.current, {
        sitekey: siteKey,
        action,
        callback: (token) => { onTokenChange?.(String(token || '')); },
        'expired-callback': () => { onTokenChange?.(''); },
        'error-callback': () => {
          onTokenChange?.('');
          setLoadError('Bot protection needs to be retried. Please refresh and try again.');
        },
      });
    }

    void mountWidget();

    return () => {
      cancelled = true;
      if (widgetIdRef.current !== null && typeof window !== 'undefined' && window.turnstile?.remove) {
        window.turnstile.remove(widgetIdRef.current);
      }
      widgetIdRef.current = null;
    };
  }, [action, isConfigured, onTokenChange, siteKey]);

  useEffect(() => {
    if (widgetIdRef.current !== null && typeof window !== 'undefined' && window.turnstile?.reset) {
      window.turnstile.reset(widgetIdRef.current);
      onTokenChange?.('');
    }
  }, [resetSignal, onTokenChange]);

  if (!isConfigured) {
    return <p style={messageStyle}>Bot protection is not configured yet. Set VITE_TURNSTILE_SITE_KEY before using public submissions.</p>;
  }

  return (
    <div style={shellStyle}>
      <div ref={containerRef} />
      {loadError ? <p style={errorStyle}>{loadError}</p> : null}
    </div>
  );
}

const shellStyle = { display: 'grid', gap: 8 };
const messageStyle = { margin: 0, fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.6 };
const errorStyle = { margin: 0, fontSize: 12, color: 'var(--danger)', lineHeight: 1.6 };
