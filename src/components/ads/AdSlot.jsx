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
import { featureKeys } from '../../domain/features';
import { useFeatureAllowed } from '../../stores/billingStore.selectors';

export default function AdSlot({ placementKey = '' }) {
  const hasAdFreeAccess = useFeatureAllowed(featureKeys.adFree);

  if (
    !placementKey ||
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
    } catch (error) {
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
    <>
      <div style={adsenseLabelRowStyle}>
        <div style={pillStyle}>
          <Megaphone size={13} strokeWidth={2.1} />
          <span>Sponsored</span>
        </div>
      </div>
      <ins
        key={`${placementKey}-${slotId}`}
        ref={adRef}
        className="adsbygoogle"
        style={adStyle}
        data-ad-client={publisherId}
        data-ad-slot={slotId}
        data-ad-format={adsConfig.adsense?.adFormat || 'auto'}
        data-full-width-responsive={
          adsConfig.adsense?.fullWidthResponsive === false ? 'false' : 'true'
        }
      />
    </>
  );
}

const wrapStyle = {
  display: 'grid',
  gap: 8,
  padding: '14px 16px',
  borderRadius: 18,
  border: '1px dashed color-mix(in srgb, var(--accent) 22%, var(--border))',
  background:
    'linear-gradient(180deg, color-mix(in srgb, var(--accent-soft) 24%, var(--surface)) 0%, color-mix(in srgb, var(--surface-strong) 94%, white 6%) 100%)',
  boxShadow: 'var(--shadow-sm)',
};

const compactWrapStyle = {
  padding: '12px 14px',
};

const pillStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 6,
  width: 'fit-content',
  minHeight: 26,
  padding: '0 10px',
  borderRadius: 999,
  background: 'color-mix(in srgb, var(--surface-elevated) 88%, transparent)',
  border: '1px solid color-mix(in srgb, var(--accent) 18%, transparent)',
  color: 'var(--accent)',
  fontSize: 'var(--text-xs)',
  fontWeight: 800,
};

const titleStyle = {
  fontSize: 'var(--text-sm)',
  fontWeight: 900,
  color: 'var(--text)',
  lineHeight: 1.35,
};

const descriptionStyle = {
  fontSize: 'var(--text-xs)',
  lineHeight: 1.55,
  color: 'var(--text-muted)',
};

const adsenseLabelRowStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'flex-start',
};
