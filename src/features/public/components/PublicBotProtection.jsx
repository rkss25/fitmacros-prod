import { useEffect, useRef, useState } from 'react';

import {
  ensureTurnstileScriptLoaded,
  getTurnstileSiteKey,
  isTurnstileConfiguredOnClient,
} from '../lib/publicBotProtection';

import styles from './PublicBotProtection.module.css';

export default function PublicBotProtection({ action = 'public_submit', onTokenChange = null, resetSignal = 0 }) {
  const containerRef = useRef(null);
  const widgetIdRef = useRef(null);
  const [loadError, setLoadError] = useState('');
  const [ready, setReady] = useState(false);
  const siteKey = getTurnstileSiteKey();
  const isConfigured = isTurnstileConfiguredOnClient();

  useEffect(() => {
    let cancelled = false;

    async function mountWidget() {
      if (!isConfigured || !containerRef.current) return;

      setLoadError('');
      setReady(false);

      const loaded = await ensureTurnstileScriptLoaded();
      if (cancelled || !loaded || !window.turnstile || !containerRef.current) {
        if (!cancelled && isConfigured) setLoadError('Bot protection could not be loaded. Please refresh and try again.');
        return;
      }

      if (widgetIdRef.current !== null) return;

      widgetIdRef.current = window.turnstile.render(containerRef.current, {
        sitekey: siteKey,
        action,
        appearance: 'always',
        theme: 'auto',
        callback: (token) => {
          setReady(true);
          onTokenChange?.(String(token || ''));
        },
        'expired-callback': () => {
          setReady(false);
          onTokenChange?.('');
        },
        'error-callback': () => {
          setReady(false);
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
      setReady(false);
      onTokenChange?.('');
    }
  }, [resetSignal, onTokenChange]);

  if (!isConfigured) {
    return <p className={styles.message}>Bot protection is not configured yet. Set VITE_TURNSTILE_SITE_KEY before using public submissions.</p>;
  }

  return (
    <div className={styles.shell}>
      <div className={styles.header}>
        <span className={styles.label}>Bot protection</span>
        <span className={ready ? styles.ready : styles.pending}>{ready ? 'Verified' : 'Required'}</span>
      </div>
      <div className={styles.widget} ref={containerRef} />
      {loadError ? <p className={styles.error}>{loadError}</p> : <p className={styles.message}>Protected by Cloudflare Turnstile.</p>}
    </div>
  );
}
