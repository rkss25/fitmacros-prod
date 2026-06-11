import React, { createRef } from 'react';
import { act, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import PublicBotProtection from './PublicBotProtection';

function installTurnstileMock() {
  const optionsByWidget = new Map();
  const turnstile = {
    render: vi.fn((_element, options) => {
      optionsByWidget.set('widget-1', options);
      return 'widget-1';
    }),
    execute: vi.fn(),
    reset: vi.fn(),
    remove: vi.fn(),
    getOptions(widgetId = 'widget-1') {
      return optionsByWidget.get(widgetId);
    },
  };

  window.turnstile = turnstile;
  return turnstile;
}

describe('PublicBotProtection', () => {
  beforeEach(() => {
    import.meta.env.VITE_TURNSTILE_SITE_KEY = 'test-site-key';
  });

  afterEach(() => {
    delete window.turnstile;
    vi.restoreAllMocks();
  });

  it('renders Turnstile in deferred execution mode so it does not verify on load', async () => {
    const turnstile = installTurnstileMock();
    const onTokenChange = vi.fn();

    render(<PublicBotProtection action="contact_submit" onTokenChange={onTokenChange} />);

    await waitFor(() => {
      expect(turnstile.render).toHaveBeenCalledTimes(1);
    });

    const options = turnstile.getOptions();
    expect(options).toMatchObject({
      sitekey: 'test-site-key',
      action: 'contact_submit',
      appearance: 'execute',
      execution: 'execute',
      size: 'flexible',
    });
    expect(turnstile.execute).not.toHaveBeenCalled();
    expect(onTokenChange).not.toHaveBeenCalledWith(expect.any(String));
    expect(screen.getByText('Ready on send')).toBeInTheDocument();
  });

  it('executes on demand and resolves with the callback token', async () => {
    const turnstile = installTurnstileMock();
    const onTokenChange = vi.fn();
    const ref = createRef();

    render(<PublicBotProtection ref={ref} action="feedback_submit" onTokenChange={onTokenChange} />);

    await waitFor(() => {
      expect(ref.current).toBeTruthy();
      expect(turnstile.render).toHaveBeenCalledTimes(1);
    });

    let tokenPromise;
    await act(async () => {
      tokenPromise = ref.current.execute();
    });

    expect(turnstile.execute).toHaveBeenCalledWith('widget-1');
    expect(screen.getByText('Checking')).toBeInTheDocument();

    await act(async () => {
      turnstile.getOptions().callback('turnstile-token');
    });

    await expect(tokenPromise).resolves.toBe('turnstile-token');
    expect(onTokenChange).toHaveBeenLastCalledWith('turnstile-token');
    expect(screen.getByText('Verified')).toBeInTheDocument();
  });

  it('resets token state when reset is requested', async () => {
    const turnstile = installTurnstileMock();
    const onTokenChange = vi.fn();
    const ref = createRef();

    render(<PublicBotProtection ref={ref} action="contact_submit" onTokenChange={onTokenChange} />);

    await waitFor(() => {
      expect(turnstile.render).toHaveBeenCalledTimes(1);
    });

    await act(async () => {
      ref.current.reset();
    });

    expect(turnstile.reset).toHaveBeenCalledWith('widget-1');
    expect(onTokenChange).toHaveBeenLastCalledWith('');
    expect(screen.getByText('Ready on send')).toBeInTheDocument();
  });
});
