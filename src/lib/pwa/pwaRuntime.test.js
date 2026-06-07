import {
  getConnectionProfile,
  isStandalonePwa,
  readPwaInstallMeasurement,
  recordPwaInstallOutcome,
  recordPwaInstallSurfaceShown,
  shouldRunPwaHeavyPreload,
  shouldShowIosInstallGuidance,
} from './pwaRuntime';

function createMemoryStorage() {
  const values = new Map();
  return {
    getItem: (key) => values.get(key) || null,
    setItem: (key, value) => values.set(key, String(value)),
    removeItem: (key) => values.delete(key),
  };
}

function createEnvironment({
  userAgent = '',
  standalone = false,
  displayStandalone = false,
  connection = null,
} = {}) {
  const localStorage = createMemoryStorage();

  return {
    navigator: {
      userAgent,
      standalone,
      connection,
    },
    window: {
      matchMedia: (query) => ({
        matches: query === '(display-mode: standalone)' ? displayStandalone : false,
      }),
      localStorage,
    },
  };
}

describe('pwaRuntime', () => {
  it('detects standalone display mode for installed app checks', () => {
    expect(isStandalonePwa(createEnvironment({ displayStandalone: true }))).toBe(true);
    expect(isStandalonePwa(createEnvironment({ standalone: true }))).toBe(true);
  });

  it('shows iOS install guidance only for non-installed Safari', () => {
    const iosSafari = createEnvironment({
      userAgent:
        'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1',
    });

    const installedIosSafari = createEnvironment({
      userAgent:
        'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1',
      standalone: true,
    });

    expect(shouldShowIosInstallGuidance(iosSafari)).toBe(true);
    expect(shouldShowIosInstallGuidance(installedIosSafari)).toBe(false);
  });



  it('records install surface and local outcome measurement without external analytics', () => {
    const environment = createEnvironment();

    recordPwaInstallSurfaceShown('more_menu_install_row', environment);
    recordPwaInstallOutcome('dismissed', 'native_prompt', environment);

    expect(readPwaInstallMeasurement(environment)).toEqual(expect.objectContaining({
      surfaceShownCount: 1,
      lastSurface: 'native_prompt',
      lastOutcome: 'dismissed',
    }));
  });

  it('treats save-data and 2g as constrained for heavy preloads', () => {
    expect(getConnectionProfile(createEnvironment({ connection: { saveData: true } })).constrained).toBe(true);
    expect(getConnectionProfile(createEnvironment({ connection: { effectiveType: '2g' } })).constrained).toBe(true);
    expect(shouldRunPwaHeavyPreload(createEnvironment({ connection: { effectiveType: '3g' } }))).toBe(false);
    expect(shouldRunPwaHeavyPreload(createEnvironment({ connection: { effectiveType: '4g' } }))).toBe(true);
  });
});
