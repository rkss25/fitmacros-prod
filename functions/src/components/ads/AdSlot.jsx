import { useEffect, useRef, useState } from 'react';
import { appIcons } from '../ui/appIcons';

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

import styles from './AdSlot.module.css';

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
  const reservedHeight = maxHeight || minHeight;
  const resolvedCompactHeight = compact
    ? reservedHeight
    : null;

  return (
    <section
      aria-label="Sponsored"
      className={[styles.shell, compact ? styles.compact : ''].filter(Boolean).join(' ')}
      style={{
        '--ad-slot-min-height': `${minHeight}px`,
        '--ad-slot-reserved-height': `${reservedHeight}px`,
        '--ad-slot-max-height': `${reservedHeight}px`,
        '--ad-slot-compact-height': resolvedCompactHeight ? `${resolvedCompactHeight}px` : 'auto',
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
      <div className={styles.pill}>
        <appIcons.ads.sponsored size={13} strokeWidth={2.1} />
        <span>Sponsored</span>
      </div>
      <div className={styles.title}>{placementConfig.title || 'Sponsored space'}</div>
      <div className={styles.description}>{description}</div>
    </>
  );
}

function AdSenseDisplayAd({ placementKey, placementConfig }) {
  const publisherId = String(adsConfig.adsense?.publisherId || '').trim();
  const slotId = String(placementConfig.adsenseSlotId || '').trim();
  const adRef = useRef(null);
  const [scriptReady, setScriptReady] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [slotStatus, setSlotStatus] = useState('');
  const hasRequestedAdRef = useRef(false);
  const shouldUsePlaceholder =
    !publisherId ||
    !slotId ||
    (loadFailed && adsConfig.adsense?.fallbackToPlaceholderWhenUnconfigured);
  const showLiveAd = scriptReady && !loadFailed && slotStatus === 'filled';

  useEffect(() => {
    hasRequestedAdRef.current = false;
    setScriptReady(false);
    setLoadFailed(false);
    setSlotStatus('');
  }, [placementKey, publisherId, slotId]);

  useEffect(() => {
    if (!publisherId || !slotId) {
      return undefined;
    }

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
  }, [publisherId, slotId]);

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
    if (!scriptReady || loadFailed || !adRef.current) {
      return undefined;
    }

    const adElement = adRef.current;

    const syncSlotState = () => {
      const status = getAdSenseSlotStatus(adElement);
      setSlotStatus((currentStatus) => (
        currentStatus === status ? currentStatus : status
      ));

      if (
        adsConfig.adsense?.fallbackToPlaceholderWhenUnconfigured &&
        shouldFallbackFromAdSenseSlotStatus(status)
      ) {
        setLoadFailed(true);
      }
    };

    syncSlotState();

    let observer = null;

    if (typeof MutationObserver !== 'undefined') {
      observer = new MutationObserver(() => {
        syncSlotState();
      });

      observer.observe(adElement, {
        attributes: true,
        attributeFilter: ['data-ad-status'],
      });
    }

    const fallbackTimer = window.setTimeout(() => {
      syncSlotState();
    }, 2500);

    return () => {
      window.clearTimeout(fallbackTimer);
      observer?.disconnect();
    };
  }, [loadFailed, scriptReady]);

  if (shouldUsePlaceholder) {
    return (
      <AdPlaceholder placementConfig={placementConfig} provider="adsense" />
    );
  }

  return (
    <>
      <div
        className={[
          styles.placeholderLayer,
          showLiveAd ? styles.placeholderLayerHidden : '',
        ].filter(Boolean).join(' ')}
        aria-hidden={showLiveAd ? 'true' : undefined}
      >
        <AdPlaceholder placementConfig={placementConfig} provider="adsense" />
      </div>
      {scriptReady ? (
        <ins
          ref={adRef}
          className={[
            'adsbygoogle',
            styles.adSense,
            showLiveAd ? styles.adSenseVisible : '',
          ].filter(Boolean).join(' ')}
          style={{
            '--adsense-min-height': `${placementConfig.minHeight || 132}px`,
            '--adsense-height': `${placementConfig.maxHeight || placementConfig.minHeight || 132}px`,
            '--adsense-max-height': `${placementConfig.maxHeight || placementConfig.minHeight || 132}px`,
          }}
          data-ad-client={publisherId}
          data-ad-slot={slotId}
          data-ad-format={placementConfig.compact ? 'horizontal' : 'auto'}
          data-full-width-responsive={placementConfig.compact ? 'false' : 'true'}
        />
      ) : null}
    </>
  );
}
