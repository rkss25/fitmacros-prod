import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';

import {
  ensureTurnstileScriptLoaded,
  getTurnstileSiteKey,
  isTurnstileConfiguredOnClient,
} from '../lib/publicBotProtection';

import styles from './PublicBotProtection.module.css';

function getBotProtectionErrorMessage(error) {
  const message = String(error?.message || '').trim();
  return message || 'Bot protection could not be completed. Please try again.';
}

const TURNSTILE_TOKEN_TIMEOUT_MS = 45000;

const TURNSTILE_OPTIONS = {
  appearance: 'interaction-only',
  execution: 'render',
  theme: 'auto',
  size: 'flexible',
};

const PublicBotProtection = forwardRef(function PublicBotProtection(
  { action = 'public_submit', onTokenChange = null, resetSignal = 0 },
  ref
) {
  const containerRef = useRef(null);
  const widgetIdRef = useRef(null);
  const tokenRef = useRef('');
  const mountedRef = useRef(false);
  const pendingChallengeRef = useRef(null);
  const [loadError, setLoadError] = useState('');
  const siteKey = getTurnstileSiteKey();
  const isConfigured = isTurnstileConfiguredOnClient();

  const settlePendingChallenge = useCallback((type, value) => {
    if (!pendingChallengeRef.current) return;
    const { resolve, reject, timeoutId } = pendingChallengeRef.current;
    if (timeoutId && typeof window !== 'undefined') window.clearTimeout(timeoutId);
    pendingChallengeRef.current = null;
    if (type === 'resolve') resolve(value);
    else reject(value instanceof Error ? value : new Error(String(value || 'Bot protection failed.')));
  }, []);

  const clearToken = useCallback(() => {
    tokenRef.current = '';
    onTokenChange?.('');
  }, [onTokenChange]);

  const handleToken = useCallback((token) => {
    const normalizedToken = String(token || '').trim();
    tokenRef.current = normalizedToken;
    setLoadError('');
    onTokenChange?.(normalizedToken);

    if (normalizedToken) {
      settlePendingChallenge('resolve', normalizedToken);
    } else {
      settlePendingChallenge('reject', new Error('Bot protection did not return a verification token. Please try again.'));
    }
  }, [onTokenChange, settlePendingChallenge]);

  const removeWidget = useCallback(() => {
    if (
      widgetIdRef.current !== null &&
      typeof window !== 'undefined' &&
      window.turnstile?.remove
    ) {
      window.turnstile.remove(widgetIdRef.current);
    }
    widgetIdRef.current = null;
  }, []);

  const resetChallenge = useCallback(() => {
    clearToken();

    if (
      widgetIdRef.current !== null &&
      typeof window !== 'undefined' &&
      window.turnstile?.reset
    ) {
      window.turnstile.reset(widgetIdRef.current);
      return;
    }

    removeWidget();
  }, [clearToken, removeWidget]);

  const readCurrentResponse = useCallback(() => {
    if (
      widgetIdRef.current === null ||
      typeof window === 'undefined' ||
      typeof window.turnstile?.getResponse !== 'function'
    ) {
      return '';
    }

    return String(window.turnstile.getResponse(widgetIdRef.current) || '').trim();
  }, []);

  const renderWidget = useCallback(async () => {
    if (!isConfigured || !containerRef.current) return false;

    if (widgetIdRef.current !== null && typeof window !== 'undefined' && window.turnstile) {
      return true;
    }

    setLoadError('');

    const loaded = await ensureTurnstileScriptLoaded();
    if (!mountedRef.current) return false;

    if (!loaded || typeof window === 'undefined' || !window.turnstile || !containerRef.current) {
      setLoadError('Bot protection could not be loaded. Please refresh and try again.');
      return false;
    }

    widgetIdRef.current = window.turnstile.render(containerRef.current, {
      sitekey: siteKey,
      action,
      ...TURNSTILE_OPTIONS,
      callback: handleToken,
      'expired-callback': () => {
        clearToken();
        settlePendingChallenge('reject', new Error('Bot protection expired. Please send again.'));
      },
      'error-callback': () => {
        clearToken();
        const message = 'Bot protection needs to be retried. Please send again.';
        setLoadError(message);
        settlePendingChallenge('reject', new Error(message));
      },
      'timeout-callback': () => {
        clearToken();
        const message = 'Bot protection timed out. Please send again.';
        setLoadError(message);
        settlePendingChallenge('reject', new Error(message));
      },
      'unsupported-callback': () => {
        clearToken();
        const message = 'This browser could not run bot protection. Please try another browser or refresh.';
        setLoadError(message);
        settlePendingChallenge('reject', new Error(message));
      },
    });

    return widgetIdRef.current !== null;
  }, [action, clearToken, handleToken, isConfigured, settlePendingChallenge, siteKey]);

  const waitForToken = useCallback(async () => {
    if (!isConfigured) return '';

    const cachedToken = tokenRef.current || readCurrentResponse();
    if (cachedToken) {
      tokenRef.current = cachedToken;
      onTokenChange?.(cachedToken);
      return cachedToken;
    }

    const ready = await renderWidget();
    if (!ready) {
      const message = 'Bot protection could not be started. Please refresh and try again.';
      setLoadError(message);
      throw new Error(message);
    }

    const renderedToken = tokenRef.current || readCurrentResponse();
    if (renderedToken) {
      tokenRef.current = renderedToken;
      onTokenChange?.(renderedToken);
      return renderedToken;
    }

    return new Promise((resolve, reject) => {
      if (pendingChallengeRef.current?.timeoutId && typeof window !== 'undefined') {
        window.clearTimeout(pendingChallengeRef.current.timeoutId);
      }

      const timeoutId = window.setTimeout(() => {
        if (!pendingChallengeRef.current) return;
        pendingChallengeRef.current = null;
        const message = 'Bot protection took too long. Please try again.';
        setLoadError(message);
        resetChallenge();
        reject(new Error(message));
      }, TURNSTILE_TOKEN_TIMEOUT_MS);

      pendingChallengeRef.current = { resolve, reject, timeoutId };
    });
  }, [isConfigured, onTokenChange, readCurrentResponse, renderWidget, resetChallenge]);

  const resetWidget = useCallback(() => {
    settlePendingChallenge('reject', new Error('Bot protection was reset. Please send again.'));
    resetChallenge();
    setLoadError('');
  }, [resetChallenge, settlePendingChallenge]);

  useImperativeHandle(ref, () => ({
    prepare: waitForToken,
    execute: waitForToken,
    reset: resetWidget,
  }), [resetWidget, waitForToken]);

  useEffect(() => {
    mountedRef.current = true;

    if (isConfigured) {
      renderWidget().catch(() => {
        if (mountedRef.current) {
          setLoadError('Bot protection could not be loaded. Please refresh and try again.');
        }
      });
    }

    return () => {
      mountedRef.current = false;
      settlePendingChallenge('reject', new Error('Bot protection was closed before it finished.'));
      removeWidget();
    };
  }, [isConfigured, removeWidget, renderWidget, settlePendingChallenge]);

  useEffect(() => {
    if (resetSignal > 0) resetWidget();
  }, [resetSignal, resetWidget]);

  if (!isConfigured) {
    return (
      <p className={styles.error}>Bot protection is not configured. Please try again later.</p>
    );
  }

  return (
    <div className={styles.quiet} aria-label="Bot protection">
      <div ref={containerRef} />
      {loadError ? <span className={styles.status}>{getBotProtectionErrorMessage(loadError)}</span> : null}
    </div>
  );
});

export default PublicBotProtection;
