import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';

import {
  ensureTurnstileScriptLoaded,
  getTurnstileSiteKey,
  isTurnstileConfiguredOnClient,
} from '../lib/publicBotProtection';

import styles from './PublicBotProtection.module.css';

const STATUS_COPY = {
  idle: {
    label: 'Ready on send',
    message: 'We’ll run a quick check when you send. Nothing to tap right now.',
  },
  loading: {
    label: 'Preparing',
    message: 'Preparing bot protection for this form.',
  },
  checking: {
    label: 'Checking',
    message: 'Checking this submission before it is sent.',
  },
  verified: {
    label: 'Verified',
    message: 'Bot protection passed for this submission.',
  },
  error: {
    label: 'Retry needed',
    message: 'Bot protection needs to be retried before sending.',
  },
  unsupported: {
    label: 'Unsupported',
    message: 'This browser could not run bot protection. Please try another browser or refresh.',
  },
};

function getBotProtectionErrorMessage(error) {
  const message = String(error?.message || '').trim();
  return message || 'Bot protection could not be completed. Please try again.';
}

const PublicBotProtection = forwardRef(function PublicBotProtection(
  { action = 'public_submit', onTokenChange = null, resetSignal = 0 },
  ref
) {
  const containerRef = useRef(null);
  const widgetIdRef = useRef(null);
  const mountedRef = useRef(false);
  const pendingChallengeRef = useRef(null);
  const [loadError, setLoadError] = useState('');
  const [status, setStatus] = useState('idle');
  const siteKey = getTurnstileSiteKey();
  const isConfigured = isTurnstileConfiguredOnClient();

  const rejectPendingChallenge = useCallback((message) => {
    if (!pendingChallengeRef.current) return;
    const { reject } = pendingChallengeRef.current;
    pendingChallengeRef.current = null;
    reject(new Error(message));
  }, []);

  const clearToken = useCallback((nextStatus = 'idle') => {
    setStatus(nextStatus);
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
    setStatus('loading');

    const loaded = await ensureTurnstileScriptLoaded();
    if (!mountedRef.current) return false;

    if (!loaded || typeof window === 'undefined' || !window.turnstile || !containerRef.current) {
      setStatus('error');
      setLoadError('Bot protection could not be loaded. Please refresh and try again.');
      return false;
    }

    widgetIdRef.current = window.turnstile.render(containerRef.current, {
      sitekey: siteKey,
      action,
      appearance: 'execute',
      execution: 'execute',
      size: 'flexible',
      theme: 'auto',
      callback: (token) => {
        const normalizedToken = String(token || '').trim();
        setLoadError('');
        setStatus(normalizedToken ? 'verified' : 'error');
        onTokenChange?.(normalizedToken);

        if (pendingChallengeRef.current) {
          const { resolve, reject } = pendingChallengeRef.current;
          pendingChallengeRef.current = null;
          if (normalizedToken) resolve(normalizedToken);
          else reject(new Error('Bot protection did not return a verification token. Please try again.'));
        }
      },
      'expired-callback': () => {
        clearToken('idle');
        rejectPendingChallenge('Bot protection expired. Please send again.');
      },
      'error-callback': () => {
        clearToken('error');
        setLoadError('Bot protection needs to be retried. Please send again.');
        rejectPendingChallenge('Bot protection needs to be retried. Please send again.');
      },
      'timeout-callback': () => {
        clearToken('error');
        setLoadError('Bot protection timed out. Please send again.');
        rejectPendingChallenge('Bot protection timed out. Please send again.');
      },
      'unsupported-callback': () => {
        clearToken('unsupported');
        setLoadError('This browser could not run bot protection. Please try another browser or refresh.');
        rejectPendingChallenge('This browser could not run bot protection. Please try another browser or refresh.');
      },
    });

    setStatus('idle');
    return widgetIdRef.current !== null;
  }, [action, clearToken, isConfigured, onTokenChange, rejectPendingChallenge, siteKey]);

  const resetWidget = useCallback(() => {
    rejectPendingChallenge('Bot protection was reset. Please send again.');
    if (widgetIdRef.current !== null && typeof window !== 'undefined' && window.turnstile?.reset) {
      window.turnstile.reset(widgetIdRef.current);
    }
    setLoadError('');
    clearToken('idle');
  }, [clearToken, rejectPendingChallenge]);

  useImperativeHandle(ref, () => ({
    async execute() {
      if (!isConfigured) return '';

      setLoadError('');
      onTokenChange?.('');

      const ready = await renderWidget();
      if (!ready || widgetIdRef.current === null || typeof window === 'undefined' || !window.turnstile?.execute) {
        const message = 'Bot protection could not be started. Please refresh and try again.';
        setStatus('error');
        setLoadError(message);
        throw new Error(message);
      }

      return new Promise((resolve, reject) => {
        pendingChallengeRef.current = { resolve, reject };
        setStatus('checking');

        try {
          window.turnstile.execute(widgetIdRef.current);
        } catch (error) {
          pendingChallengeRef.current = null;
          const message = getBotProtectionErrorMessage(error);
          setStatus('error');
          setLoadError(message);
          reject(new Error(message));
        }
      });
    },
    reset: resetWidget,
  }), [isConfigured, onTokenChange, renderWidget, resetWidget]);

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
      <div className={`${styles.shell} ${styles.shellWarning}`}>
        <div className={styles.statusRow}>
          <span className={styles.statusDot} aria-hidden="true" />
          <span className={styles.label}>Bot protection</span>
          <span className={styles.statusPill}>Not configured</span>
        </div>
        <p className={styles.message}>Set VITE_TURNSTILE_SITE_KEY before using public submissions.</p>
      </div>
    );
  }

  const statusCopy = STATUS_COPY[status] || STATUS_COPY.idle;
  const shellClassName = [
    styles.shell,
    status === 'checking' ? styles.shellChecking : '',
    status === 'verified' ? styles.shellVerified : '',
    status === 'error' || status === 'unsupported' ? styles.shellError : '',
  ].filter(Boolean).join(' ');

  return (
    <div className={shellClassName}>
      <div className={styles.statusRow}>
        <span className={styles.statusDot} aria-hidden="true" />
        <span className={styles.label}>Bot protection</span>
        <span className={styles.statusPill}>{statusCopy.label}</span>
      </div>
      <p className={loadError ? styles.error : styles.message}>{loadError || statusCopy.message}</p>
      <div className={styles.widgetWrap} aria-hidden={status !== 'checking'}>
        <div className={styles.widget} ref={containerRef} />
      </div>
    </div>
  );
});

export default PublicBotProtection;
