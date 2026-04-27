import { useEffect, useMemo, useRef, useState } from 'react';
import { Megaphone } from 'lucide-react';

import {
  adsConfig,
  getAdPlacementConfig,
  getResolvedWebAdProvider,
  isAdSenseConfiguredForPlacement,
  shouldRenderAdPlacementForViewer,
} from '../../lib/config/adsConfig';
import {
  ensureAdSenseScriptLoaded,
  getAdSenseSlotStatus,
  shouldFallbackFromAdSenseSlotStatus,
} from '../../lib/ads/adsense';
import useConsentPreferences from '../../lib/hooks/useConsentPreferences';
import { featureKeys } from '../../domain/features';
import { useFeatureAllowed } from '../../stores/billingStore.selectors';

export default function AdSlot({ placementKey = '' }) {
  const hasAdFreeAccess = useFeatureAllowed(featureKeys.adFree);
  const { consent, hasDecision } = useConsentPreferences();
  const hasMarketingConsent = hasDecision && Boolean(consent?.marketing);

  if (
    !placementKey ||
    !hasMarketingConsent ||
    !shouldRenderAdPlacementForViewer(placementKey, { hasAdFreeAccess })
  ) {
    return null;
  }

  const placementConfig = getAdPlacementConfig(placementKey);
  const provider = getResolvedWebAdProvider();
  const canRenderAdSense =
    provider === 'adsense' && isAdSenseConfiguredForPlacement(placementKey);

  return (
    <AdShell
      compact={placementConfig.compact}
      minHeight={placementConfig.minHeight}
      maxHeight={placementConfig.maxHeight}
    >
      {canRenderAdSense ? (
        <AdSenseDisplayAd
          placementKey={placementKey}
          placementConfig={placementConfig}
        />
      ) : (
        <AdPlaceholder placementConfig={placementConfig} provider={provider} />
      )}
    </AdShell>
  );
}

function AdShell({ compact = false, minHeight = 132, maxHeight = null, children }) {
  const resolvedCompactHeight = compact
    ? maxHeight || minHeight
    : null;

  return (
    <section
      aria-label="Sponsored"
      style={{
        ...wrapStyle,
        ...(compact ? compactWrapStyle : null),
        minHeight,
        ...(compact
          ? {
              height: resolvedCompactHeight,
              maxHeight: resolvedCompactHeight,
              overflow: 'hidden',
            }
          : maxHeight
            ? { maxHeight }
            : null),
      }}
    >
      {children}
    </section>
  );
}

function AdPlaceholder({ placementConfig, provider }) {
  const isAdSenseMode = provider === 'adsense';
  const publisherConfigured = String(
    adsConfig.adsense?.publisherId || ''
  ).trim();
  const slotConfigured = String(placementConfig.adsenseSlotId || '').trim();

  let description = placementConfig.description || 'Reserved space';

  if (isAdSenseMode && (!publisherConfigured || !slotConfigured)) {
    description =
      'Add your AdSense publisher ID and slot ID in adsConfig.js to preview this placement later.';
  }

  return (
    <>
      <div style={pillStyle}>
        <Megaphone size={13} strokeWidth={2.1} />
        <span>Sponsored</span>
      </div>
      <div style={titleStyle}>{placementConfig.title || 'Sponsored space'}</div>
      <div style={descriptionStyle}>{description}</div>
    </>
  );
}

function AdSenseDisplayAd({ placementKey, placementConfig }) {
  const publisherId = String(adsConfig.adsense?.publisherId || '').trim();
  const slotId = String(placementConfig.adsenseSlotId || '').trim();
  const adRef = useRef(null);
  const [scriptReady, setScriptReady] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const hasRequestedAdRef = useRef(false);

  const adStyle = useMemo(
    () => ({
      display: 'block',
      width: '100%',
      minHeight: placementConfig.minHeight || 132,
      height: placementConfig.compact ? (placementConfig.minHeight || 132) : 'auto',
      maxHeight: placementConfig.maxHeight || 'none',
      overflow: 'hidden',
    }),
    [placementConfig.compact, placementConfig.maxHeight, placementConfig.minHeight]
  );

  useEffect(() => {
    hasRequestedAdRef.current = false;
    setScriptReady(false);
    setLoadFailed(false);
  }, [placementKey, publisherId, slotId]);

  useEffect(() => {
    let isActive = true;

    ensureAdSenseScriptLoaded(publisherId).then((loaded) => {
      if (!isActive) {
        return;
      }

      setScriptReady(loaded);
      setLoadFailed(!loaded);
    });

    return () => {
      isActive = false;
    };
  }, [publisherId]);

  useEffect(() => {
    if (
      !scriptReady ||
      loadFailed ||
      hasRequestedAdRef.current ||
      !adRef.current
    ) {
      return;
    }

    try {
      window.adsbygoogle = window.adsbygoogle || [];
      window.adsbygoogle.push({});
      hasRequestedAdRef.current = true;
    } catch (_error) {
      setLoadFailed(true);
    }
  }, [loadFailed, scriptReady]);

  useEffect(() => {
    if (
      !scriptReady ||
      loadFailed ||
      !adsConfig.adsense?.fallbackToPlaceholderWhenUnconfigured ||
      !adRef.current
    ) {
      return undefined;
    }

    const adElement = adRef.current;

    const syncFallbackState = () => {
      const status = getAdSenseSlotStatus(adElement);

      if (shouldFallbackFromAdSenseSlotStatus(status)) {
        setLoadFailed(true);
      }
    };

    syncFallbackState();

    let observer = null;

    if (typeof MutationObserver !== 'undefined') {
      observer = new MutationObserver(() => {
        syncFallbackState();
      });

      observer.observe(adElement, {
        attributes: true,
        attributeFilter: ['data-ad-status'],
      });
    }

    const fallbackTimer = window.setTimeout(() => {
      syncFallbackState();
    }, 2500);

    return () => {
      window.clearTimeout(fallbackTimer);
      observer?.disconnect();
    };
  }, [loadFailed, scriptReady]);

  if (!publisherId || !slotId) {
    return (
      <AdPlaceholder placementConfig={placementConfig} provider="adsense" />
    );
  }

  if (loadFailed && adsConfig.adsense?.fallbackToPlaceholderWhenUnconfigured) {
    return (
      <AdPlaceholder placementConfig={placementConfig} provider="adsense" />
    );
  }

  return (
    <ins
      ref={adRef}
      className="adsbygoogle"
      style={adStyle}
      data-ad-client={publisherId}
      data-ad-slot={slotId}
      data-ad-format={placementConfig.compact ? 'horizontal' : 'auto'}
      data-full-width-responsive={placementConfig.compact ? 'false' : 'true'}
    />
  );
}

const wrapStyle = {
  position: 'relative',
  display: 'grid',
  gap: 10,
  alignItems: 'center',
  justifyItems: 'start',
  padding: '14px 16px',
  borderRadius: 18,
  border: '1px dashed rgba(148, 163, 184, 0.34)',
  background: 'linear-gradient(180deg, rgba(15, 23, 42, 0.02), rgba(15, 23, 42, 0.04))',
  color: 'var(--text)',
};

const compactWrapStyle = {
  gap: 8,
  padding: '10px 12px',
  borderRadius: 14,
};

const pillStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 6,
  padding: '4px 10px',
  borderRadius: 999,
  background: 'rgba(99, 102, 241, 0.10)',
  color: 'var(--text-muted)',
  fontSize: 11,
  fontWeight: 700,
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
};

const titleStyle = {
  fontSize: 15,
  fontWeight: 700,
  color: 'var(--text)',
};

const descriptionStyle = {
  fontSize: 13,
  lineHeight: 1.6,
  color: 'var(--text-muted)',
};
