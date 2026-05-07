import { describe, expect, it, vi } from 'vitest';

vi.mock('../../../lib/firebase/client', () => ({
  auth: { currentUser: null },
  appRuntimeConfig: {
    firebase: {
      functionsRegion: 'us-central1',
      config: { projectId: 'fitmacros-test' },
      useEmulators: false,
      emulatorHost: 'localhost',
      functionsEmulatorPort: 5001,
    },
  },
}));

const { isDevelopmentPreviewOrigin } = await import('./publicSubmissionApi');

describe('publicSubmissionApi', () => {
  it('recognizes local and preview origins', () => {
    expect(isDevelopmentPreviewOrigin('http://localhost:5173')).toBe(true);
    expect(isDevelopmentPreviewOrigin('https://fitmacrosv1.local-credentialless.webcontainer.io')).toBe(true);
    expect(isDevelopmentPreviewOrigin('https://fitmacros.app')).toBe(false);
  });
});
