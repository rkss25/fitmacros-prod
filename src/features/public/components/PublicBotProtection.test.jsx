import React, { createRef } from 'react';
import { act, render, waitFor } from '@testing-library/react';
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

  it('does not render or verify Turnstile on page load', async () => {
    const turnstile = installTurnstileMock();
    const onTokenChange = vi.fn();

    render(<PublicBotProtection action="contact_submit" onTokenChange={onTokenChange} />);

    await act(async () => {});

    expect(turnstile.render).not.toHaveBeenCalled();
    expect(turnstile.execute).not.toHaveBeenCalled();
    expect(onTokenChange).not.toHaveBeenCalledWith(expect.any(String));
  });

  it('renders quiet managed Turnstile only when a token is requested', async () => {
    const turnstile = installTurnstileMock();
    const onTokenChange = vi.fn();
    const ref = createRef();

    render(<PublicBotProtection ref={ref} action="feedback_submit" onTokenChange={onTokenChange} />);

    await waitFor(() => {
      expect(ref.current).toBeTruthy();
    });

    let tokenPromise;
    await act(async () => {
      tokenPromise = ref.current.prepare();
    });

    expect(turnstile.render).toHaveBeenCalledTimes(1);
    expect(turnstile.getOptions()).toMatchObject({
      sitekey: 'test-site-key',
      action: 'feedback_submit',
      appearance: 'always',
      size: 'normal',
    });
    expect(turnstile.getOptions().execution).toBeUndefined();
    expect(turnstile.execute).not.toHaveBeenCalled();

    await act(async () => {
      turnstile.getOptions().callback('turnstile-token');
    });

    await expect(tokenPromise).resolves.toBe('turnstile-token');
    expect(onTokenChange).toHaveBeenLastCalledWith('turnstile-token');
  });

  it('removes the widget and clears token state when reset is requested', async () => {
    const turnstile = installTurnstileMock();
    const onTokenChange = vi.fn();
    const ref = createRef();

    render(<PublicBotProtection ref={ref} action="contact_submit" onTokenChange={onTokenChange} />);

    const promise = ref.current.execute();

    await waitFor(() => {
      expect(turnstile.render).toHaveBeenCalledTimes(1);
      expect(turnstile.getOptions()).toBeTruthy();
    });

    await act(async () => {
      turnstile.getOptions().callback('turnstile-token');
    });

    await promise;

    await act(async () => {
      ref.current.reset();
    });

    expect(turnstile.remove).toHaveBeenCalledWith('widget-1');
    expect(onTokenChange).toHaveBeenLastCalledWith('');
  });
});
