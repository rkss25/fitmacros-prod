import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';

import botProtectionService from '../../../platform/bot-protection/botProtectionService.web';

import styles from './PublicBotProtection.module.css';

function getBotProtectionErrorMessage(error) {
  const message = String(error?.message || '').trim();
  return message || 'Bot protection could not be completed. Please try again.';
}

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
  const [loadError, setLoadError] = useState('');
  const provider = botProtectionService.implementation;
  const siteKey = provider?.getSiteKey() || '';
  const isConfigured = Boolean(provider?.isConfigured());

  const clearToken = useCallback(() => {
    tokenRef.current = '';
    onTokenChange?.('');
  }, [onTokenChange]);

  const handleToken = useCallback((token) => {
    const normalizedToken = String(token || '').trim();
    tokenRef.current = normalizedToken;
    setLoadError('');
    onTokenChange?.(normalizedToken);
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

    const loaded = await provider?.ensureScriptLoaded();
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
      },
      'error-callback': () => {
        clearToken();
        setLoadError('Bot protection needs to be retried. Please send again.');
      },
      'timeout-callback': () => {
        clearToken();
        setLoadError('Bot protection timed out. Please send again.');
      },
      'unsupported-callback': () => {
        clearToken();
        setLoadError('This browser could not run bot protection. Please try another browser or refresh.');
      },
    });

    return widgetIdRef.current !== null;
  }, [action, clearToken, handleToken, isConfigured, provider, siteKey]);

  const readToken = useCallback(async () => {
    if (!isConfigured) return '';

    const cachedToken = tokenRef.current || readCurrentResponse();
    if (cachedToken) {
      tokenRef.current = cachedToken;
      onTokenChange?.(cachedToken);
      return cachedToken;
    }

    const ready = await renderWidget();
    if (!ready) {
      throw new Error('Bot protection could not be started. Please refresh and try again.');
    }

    const renderedToken = tokenRef.current || readCurrentResponse();
    if (renderedToken) {
      tokenRef.current = renderedToken;
      onTokenChange?.(renderedToken);
      return renderedToken;
    }

    throw new Error('Please complete bot protection before submitting.');
  }, [isConfigured, onTokenChange, readCurrentResponse, renderWidget]);

  const resetWidget = useCallback(() => {
    resetChallenge();
    setLoadError('');
  }, [resetChallenge]);

  useImperativeHandle(ref, () => ({
    prepare: readToken,
    execute: readToken,
    reset: resetWidget,
  }), [readToken, resetWidget]);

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
      removeWidget();
    };
  }, [isConfigured, removeWidget, renderWidget]);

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
