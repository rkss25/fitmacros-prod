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

const TURNSTILE_EXECUTE_TIMEOUT_MS = 15000;

const PublicBotProtection = forwardRef(function PublicBotProtection(
  { action = 'public_submit', onTokenChange = null, resetSignal = 0 },
  ref
) {
  const containerRef = useRef(null);
  const widgetIdRef = useRef(null);
  const mountedRef = useRef(false);
  const pendingChallengeRef = useRef(null);
  const [loadError, setLoadError] = useState('');
  const siteKey = getTurnstileSiteKey();
  const isConfigured = isTurnstileConfiguredOnClient();

  const rejectPendingChallenge = useCallback((message) => {
    if (!pendingChallengeRef.current) return;
    const { reject } = pendingChallengeRef.current;
    pendingChallengeRef.current = null;
    reject(new Error(message));
  }, []);

  const clearToken = useCallback(() => {
    onTokenChange?.('');
  }, [onTokenChange]);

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
      appearance: 'execute',
      execution: 'execute',
      theme: 'auto',
      callback: (token) => {
        const normalizedToken = String(token || '').trim();
        setLoadError('');
        onTokenChange?.(normalizedToken);

        if (pendingChallengeRef.current) {
          const { resolve, reject } = pendingChallengeRef.current;
          pendingChallengeRef.current = null;
          if (normalizedToken) resolve(normalizedToken);
          else reject(new Error('Bot protection did not return a verification token. Please try again.'));
        }
      },
      'expired-callback': () => {
        clearToken();
        rejectPendingChallenge('Bot protection expired. Please send again.');
      },
      'error-callback': () => {
        clearToken();
        setLoadError('Bot protection needs to be retried. Please send again.');
        rejectPendingChallenge('Bot protection needs to be retried. Please send again.');
      },
      'timeout-callback': () => {
        clearToken();
        setLoadError('Bot protection timed out. Please send again.');
        rejectPendingChallenge('Bot protection timed out. Please send again.');
      },
      'unsupported-callback': () => {
        clearToken();
        setLoadError('This browser could not run bot protection. Please try another browser or refresh.');
        rejectPendingChallenge('This browser could not run bot protection. Please try another browser or refresh.');
      },
    });

    return widgetIdRef.current !== null;
  }, [action, clearToken, isConfigured, onTokenChange, rejectPendingChallenge, siteKey]);

  const resetWidget = useCallback(() => {
    rejectPendingChallenge('Bot protection was reset. Please send again.');
    if (widgetIdRef.current !== null && typeof window !== 'undefined' && window.turnstile?.reset) {
      window.turnstile.reset(widgetIdRef.current);
    }
    setLoadError('');
    clearToken();
  }, [clearToken, rejectPendingChallenge]);

  useImperativeHandle(ref, () => ({
    async execute() {
      if (!isConfigured) return '';

      setLoadError('');
      onTokenChange?.('');

      const ready = await renderWidget();
      if (!ready || widgetIdRef.current === null || typeof window === 'undefined' || !window.turnstile?.execute) {
        const message = 'Bot protection could not be started. Please refresh and try again.';
        setLoadError(message);
        throw new Error(message);
      }

      return new Promise((resolve, reject) => {
        let timeoutId = null;
        const settle = (callback, value) => {
          if (timeoutId) window.clearTimeout(timeoutId);
          callback(value);
        };

        pendingChallengeRef.current = {
          resolve: (token) => settle(resolve, token),
          reject: (challengeError) => settle(reject, challengeError),
        };

        timeoutId = window.setTimeout(() => {
          if (!pendingChallengeRef.current) return;
          pendingChallengeRef.current = null;
          const message = 'Bot protection took too long. Please send again.';
          setLoadError(message);
          clearToken();
          reject(new Error(message));
        }, TURNSTILE_EXECUTE_TIMEOUT_MS);

        try {
          window.turnstile.execute(widgetIdRef.current);
        } catch (error) {
          pendingChallengeRef.current = null;
          if (timeoutId) window.clearTimeout(timeoutId);
          const message = getBotProtectionErrorMessage(error);
          setLoadError(message);
          reject(new Error(message));
        }
      });
    },
    reset: resetWidget,
  }), [clearToken, isConfigured, onTokenChange, renderWidget, resetWidget]);

  useEffect(() => {
    mountedRef.current = true;
    void renderWidget();

    return () => {
      mountedRef.current = false;
      rejectPendingChallenge('Bot protection was closed before it finished.');
      removeWidget();
    };
  }, [rejectPendingChallenge, removeWidget, renderWidget]);

  useEffect(() => {
    if (resetSignal > 0) resetWidget();
  }, [resetSignal, resetWidget]);

  if (!isConfigured) {
    return (
      <p className={styles.error}>Bot protection is not configured. Please try again later.</p>
    );
  }

  return (
    <div className={styles.invisible} aria-hidden="true">
      <div ref={containerRef} />
      {loadError ? <span>{loadError}</span> : null}
    </div>
  );
});

export default PublicBotProtection;
