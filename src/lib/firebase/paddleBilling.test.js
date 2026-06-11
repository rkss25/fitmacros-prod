import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mockGetIdToken = vi.fn();

vi.mock('./client', () => ({
  auth: {
    currentUser: {
      uid: 'user-1',
      email: 'user@example.com',
      getIdToken: mockGetIdToken,
    },
  },
  appRuntimeConfig: {
    firebase: {
      functionsRegion: 'us-central1',
      useEmulators: true,
      emulatorHost: 'localhost',
      functionsEmulatorPort: 5001,
      config: { projectId: 'fitmacros-test' },
    },
  },
}));

async function importPaddleBilling() {
  vi.resetModules();
  return import('./paddleBilling');
}

describe('paddleBilling', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_PADDLE_ENV', 'sandbox');
    vi.stubEnv('VITE_PADDLE_CLIENT_TOKEN', 'test_client_token');
    vi.stubEnv('VITE_PADDLE_PREMIUM_MONTHLY_PRICE_ID', 'pri_monthly');
    vi.stubEnv('VITE_PADDLE_PREMIUM_ANNUAL_PRICE_ID', 'pri_annual');
    mockGetIdToken.mockResolvedValue('id-token');
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ customerId: 'ctm_123', url: 'https://portal.test' }),
    });
    document.head.innerHTML = '';
    window.Paddle = {
      Environment: { set: vi.fn() },
      Initialize: vi.fn(),
      Checkout: { open: vi.fn() },
    };
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
    delete window.Paddle;
  });

  it('creates a Paddle customer profile through the Firebase function', async () => {
    const paddleBilling = await importPaddleBilling();

    const result = await paddleBilling.ensurePaddleCustomerProfile();

    expect(result.customerId).toBe('ctm_123');
    expect(fetch).toHaveBeenCalledWith(
      'http://localhost:5001/fitmacros-test/us-central1/createPaddleCustomerProfile',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({ Authorization: 'Bearer id-token' }),
      })
    );
  });

  it('opens Paddle checkout with annual price id and Firebase custom data', async () => {
    const paddleBilling = await importPaddleBilling();

    const result = await paddleBilling.openPremiumCheckout({ billingInterval: 'annual' });

    expect(result.opened).toBe(true);
    expect(window.Paddle.Environment.set).toHaveBeenCalledWith('sandbox');
    expect(window.Paddle.Initialize).toHaveBeenCalledWith(expect.objectContaining({
      token: 'test_client_token',
      eventCallback: expect.any(Function),
    }));
    expect(window.Paddle.Checkout.open).toHaveBeenCalledWith(expect.objectContaining({
      items: [{ priceId: 'pri_annual', quantity: 1 }],
      customer: { id: 'ctm_123' },
      customData: expect.objectContaining({
        firebaseUid: 'user-1',
        billingInterval: 'annual',
        billingProvider: 'paddle',
      }),
    }));
  });


  it('opens Paddle checkout with email only when no customer id exists yet', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ customerId: '', url: 'https://portal.test' }),
    });
    const paddleBilling = await importPaddleBilling();

    const result = await paddleBilling.openPremiumCheckout({ billingInterval: 'monthly' });

    expect(result.opened).toBe(true);
    expect(window.Paddle.Checkout.open).toHaveBeenCalledWith(expect.objectContaining({
      items: [{ priceId: 'pri_monthly', quantity: 1 }],
      customer: { email: 'user@example.com' },
    }));
  });

  it('returns a clear checkout error when a price id is missing', async () => {
    vi.stubEnv('VITE_PADDLE_PREMIUM_ANNUAL_PRICE_ID', '');
    const paddleBilling = await importPaddleBilling();

    const result = await paddleBilling.openPremiumCheckout({ billingInterval: 'annual' });

    expect(result.opened).toBe(false);
    expect(result.error).toContain('annual premium price id');
  });



  it('syncs Paddle billing state through the Firebase function', async () => {
    const paddleBilling = await importPaddleBilling();

    const result = await paddleBilling.syncPaddleBillingState();

    expect(result.error).toBe('');
    expect(fetch).toHaveBeenCalledWith(
      'http://localhost:5001/fitmacros-test/us-central1/syncPaddleBillingState',
      expect.objectContaining({ method: 'POST' })
    );
  });

  it('removes checkout callbacks if Paddle checkout open fails', async () => {
    const onCompleted = vi.fn();
    window.Paddle.Checkout.open.mockImplementation(() => {
      throw new Error('checkout failed');
    });
    const paddleBilling = await importPaddleBilling();

    const result = await paddleBilling.openPremiumCheckout({ onCompleted });
    const initPayload = window.Paddle.Initialize.mock.calls[0][0];

    initPayload.eventCallback({ name: 'checkout.completed' });

    expect(result.opened).toBe(false);
    expect(onCompleted).not.toHaveBeenCalled();
  });

  it('creates a Paddle customer portal session through the Firebase function', async () => {
    const paddleBilling = await importPaddleBilling();

    const result = await paddleBilling.createPremiumPortalSession();

    expect(result.url).toBe('https://portal.test');
    expect(fetch).toHaveBeenCalledWith(
      'http://localhost:5001/fitmacros-test/us-central1/createPaddlePortalSession',
      expect.objectContaining({ method: 'POST' })
    );
  });
});
