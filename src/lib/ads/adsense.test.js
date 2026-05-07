import {
  buildAdSenseScriptSrc,
  getAdSenseSlotStatus,
  shouldFallbackFromAdSenseSlotStatus,
} from './adsense';

describe('adsense helpers', () => {
  it('builds the expected AdSense script source', () => {
    expect(buildAdSenseScriptSrc('ca-pub-123456')).toBe(
      'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-123456'
    );
  });

  it('reads the normalized slot status from the rendered ad element', () => {
    const element = document.createElement('ins');
    element.setAttribute('data-ad-status', 'Unfilled');

    expect(getAdSenseSlotStatus(element)).toBe('unfilled');
  });

  it('marks only unfilled slots for placeholder fallback', () => {
    expect(shouldFallbackFromAdSenseSlotStatus('unfilled')).toBe(true);
    expect(shouldFallbackFromAdSenseSlotStatus('filled')).toBe(false);
    expect(shouldFallbackFromAdSenseSlotStatus('')).toBe(false);
  });
});
