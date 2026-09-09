import React, { createRef } from 'react';
import { act, render, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import PublicBotProtection from './PublicBotProtection';

function installTurnstileMock() {
  const optionsByWidget = new Map();
  let response = '';
  const turnstile = {
    render: vi.fn((_element, options) => {
      optionsByWidget.set('widget-1', options);
      return 'widget-1';
    }),
    execute: vi.fn(),
    reset: vi.fn(() => {
      response = '';
    }),
    remove: vi.fn(),
    getResponse: vi.fn(() => response),
    setResponse(nextResponse = '') {
      response = nextResponse;
    },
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

  it('quietly renders a managed Turnstile widget on page load without calling execute', async () => {
    const turnstile = installTurnstileMock();
    const onTokenChange = vi.fn();

    render(<PublicBotProtection action="contact_submit" onTokenChange={onTokenChange} />);

    await waitFor(() => {
      expect(turnstile.render).toHaveBeenCalledTimes(1);
    });

    expect(turnstile.getOptions()).toMatchObject({
      sitekey: expect.any(String),
      action: 'contact_submit',
      appearance: 'interaction-only',
      execution: 'render',
      size: 'flexible',
    });
    expect(turnstile.getOptions().sitekey.length).toBeGreaterThan(0);
    expect(turnstile.execute).not.toHaveBeenCalled();
    expect(onTokenChange).not.toHaveBeenCalledWith(expect.any(String));
  });

  it('does not wait forever when submit is attempted before a token is available', async () => {
    const turnstile = installTurnstileMock();
    const ref = createRef();

    render(<PublicBotProtection ref={ref} action="feedback_submit" />);

    await waitFor(() => {
      expect(ref.current).toBeTruthy();
      expect(turnstile.render).toHaveBeenCalledTimes(1);
    });

    await expect(ref.current.execute()).rejects.toThrow('Please complete bot protection before submitting.');
    expect(turnstile.execute).not.toHaveBeenCalled();
  });

  it('resolves token requests from the managed widget callback', async () => {
    const turnstile = installTurnstileMock();
    const onTokenChange = vi.fn();
    const ref = createRef();

    render(<PublicBotProtection ref={ref} action="feedback_submit" onTokenChange={onTokenChange} />);

    await waitFor(() => {
      expect(ref.current).toBeTruthy();
      expect(turnstile.render).toHaveBeenCalledTimes(1);
    });

    await act(async () => {
      turnstile.setResponse('turnstile-token');
      turnstile.getOptions().callback('turnstile-token');
    });

    await expect(ref.current.prepare()).resolves.toBe('turnstile-token');
    expect(onTokenChange).toHaveBeenLastCalledWith('turnstile-token');
  });

  it('resets the widget and clears token state when reset is requested', async () => {
    const turnstile = installTurnstileMock();
    const onTokenChange = vi.fn();
    const ref = createRef();

    render(<PublicBotProtection ref={ref} action="contact_submit" onTokenChange={onTokenChange} />);

    await waitFor(() => {
      expect(turnstile.render).toHaveBeenCalledTimes(1);
      expect(turnstile.getOptions()).toBeTruthy();
    });

    await act(async () => {
      turnstile.setResponse('turnstile-token');
      turnstile.getOptions().callback('turnstile-token');
    });

    await expect(ref.current.execute()).resolves.toBe('turnstile-token');

    await act(async () => {
      ref.current.reset();
    });

    expect(turnstile.reset).toHaveBeenCalledWith('widget-1');
    expect(onTokenChange).toHaveBeenLastCalledWith('');
  });
});
