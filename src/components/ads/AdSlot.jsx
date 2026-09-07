import { useEffect, useRef, useState } from 'react';
import { appIcons } from '../ui/appIcons';
import { adsConfig, getAdPlacementConfig, getResolvedWebAdProvider, shouldRenderAdPlacementForViewer } from '../../lib/config/adsConfig';
import adsService from '../../platform/ads/adsService.web';
import useConsentPreferences from '../../lib/hooks/useConsentPreferences';
import { canUseAdsQaControls, shouldUseDefaultAdsPlaceholderPreview, useAdsQaState } from '../../lib/ads/adsQaRuntime';
import { featureKeys } from '../../domain/features';
import { usePremiumGateState } from '../../stores/billingStore.selectors';
import styles from './AdSlot.module.css';

const adsPolicy = adsService.implementation?.policy || {};
const adsProvider = adsService.implementation?.provider || {};
const getAdSenseRuntimeDecision = adsPolicy.getAdSenseRuntimeDecision || (() => ({ allowed: false, reason: 'provider-unavailable' }));
const ensureAdSenseScriptLoaded = adsProvider.ensureAdSenseScriptLoaded || (() => Promise.resolve(false));
const getAdSenseSlotStatus = adsProvider.getAdSenseSlotStatus || (() => 'unknown');

export default function AdSlot({ placementKey = '' }) {
  const adFreeGate = usePremiumGateState(featureKeys.adFree);
  const { consent, hasDecision } = useConsentPreferences();
  const adsQa = useAdsQaState();
  const qaControlsAvailable = canUseAdsQaControls();
  const defaultPlaceholderPreview = qaControlsAvailable && shouldUseDefaultAdsPlaceholderPreview();
  const bypassConsent = qaControlsAvailable && Boolean(adsQa.bypassConsent || defaultPlaceholderPreview);
  const bypassPremiumGate = qaControlsAvailable && Boolean(adsQa.bypassPremiumGate);
  const forcePlaceholder = qaControlsAvailable && Boolean(adsQa.forcePlaceholder || defaultPlaceholderPreview);
  const hasMarketingConsent = bypassConsent || (hasDecision && Boolean(consent?.marketing));
  if (!placementKey || !hasMarketingConsent) return null;
  const placementConfig = getAdPlacementConfig(placementKey);
  if (!bypassPremiumGate && !placementConfig.ignorePremiumGate && adFreeGate.pending) return null;
  if (!bypassPremiumGate && !shouldRenderAdPlacementForViewer(placementKey, { hasAdFreeAccess: adFreeGate.allowed })) return null;
  const provider = getResolvedWebAdProvider();
  const runtimeDecision = getAdSenseRuntimeDecision({ placementKey });
  const canRenderAdSense = !forcePlaceholder && provider === 'adsense' && runtimeDecision.allowed;
  const canRenderQaPlaceholder = forcePlaceholder || (provider !== 'adsense' && qaControlsAvailable);
  if (!canRenderAdSense && !canRenderQaPlaceholder) return null;
  return <AdShell placementConfig={placementConfig} qaPreview={forcePlaceholder || bypassConsent || bypassPremiumGate}>{canRenderAdSense ? <AdSenseDisplayAd placementKey={placementKey} placementConfig={placementConfig} /> : <AdPlaceholder placementConfig={placementConfig} provider={provider} />}</AdShell>;
}
function AdShell({ placementConfig, children, qaPreview = false }) {
  const minHeight = placementConfig.minHeight || 132;
  const reservedHeight = placementConfig.maxHeight || minHeight;
  const compact = Boolean(placementConfig.compact);
  return <section aria-label={`Sponsored${placementConfig.screen ? ` for ${placementConfig.screen}` : ''}`} className={[styles.shell, compact ? styles.compact : ''].filter(Boolean).join(' ')} data-ad-placement={placementConfig.screen || 'app'} data-ad-qa-preview={qaPreview ? 'true' : undefined} style={{ '--ad-slot-min-height': `${minHeight}px`, '--ad-slot-reserved-height': `${reservedHeight}px`, '--ad-slot-max-height': `${reservedHeight}px` }}>{children}</section>;
}
function AdPlaceholder({ placementConfig, provider }) {
  const isAdSenseMode = provider === 'adsense';
  const publisherConfigured = String(adsConfig.adsense?.publisherId || '').trim();
  const slotConfigured = String(placementConfig.adsenseSlotId || '').trim();
  let description = placementConfig.description || 'Reserved space';
  if (isAdSenseMode && (!publisherConfigured || !slotConfigured)) description = placementConfig.adsenseSlotEnvVar ? `Add ${placementConfig.adsenseSlotEnvVar} before enabling live AdSense for this placement.` : 'Add the AdSense slot ID in adsConfig.js before enabling live AdSense for this placement.';
  return <div className={styles.placeholderContent}><div className={styles.sponsoredLabel}><appIcons.ads.sponsored size={13} strokeWidth={2.2} /><span>Sponsored</span></div><div className={styles.title}>{placementConfig.title || 'Sponsored space'}</div><div className={styles.description}>{description}</div></div>;
}
function AdSenseDisplayAd({ placementKey, placementConfig }) {
  const publisherId = String(adsConfig.adsense?.publisherId || '').trim();
  const slotId = String(placementConfig.adsenseSlotId || '').trim();
  const adRef = useRef(null);
  const [scriptReady, setScriptReady] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [slotStatus, setSlotStatus] = useState('');
  const hasRequestedAdRef = useRef(false);
  const showLiveAd = scriptReady && !loadFailed && slotStatus === 'filled';
  useEffect(() => { hasRequestedAdRef.current = false; setScriptReady(false); setLoadFailed(false); setSlotStatus(''); }, [placementKey, publisherId, slotId]);
  useEffect(() => { if (!publisherId || !slotId) return undefined; let isActive = true; ensureAdSenseScriptLoaded(publisherId).then((loaded) => { if (!isActive) return; setScriptReady(loaded); setLoadFailed(!loaded); }); return () => { isActive = false; }; }, [publisherId, slotId]);
  useEffect(() => { if (!scriptReady || loadFailed || hasRequestedAdRef.current || !adRef.current) return; try { window.adsbygoogle = window.adsbygoogle || []; window.adsbygoogle.push({}); hasRequestedAdRef.current = true; } catch { setLoadFailed(true); } }, [loadFailed, scriptReady]);
  useEffect(() => { if (!scriptReady || loadFailed || !adRef.current) return undefined; const adElement = adRef.current; const syncSlotState = () => { const status = getAdSenseSlotStatus(adElement); setSlotStatus((currentStatus) => (currentStatus === status ? currentStatus : status)); }; syncSlotState(); let observer = null; if (typeof MutationObserver !== 'undefined') { observer = new MutationObserver(() => syncSlotState()); observer.observe(adElement, { attributes: true, attributeFilter: ['data-ad-status'] }); } const fallbackTimer = window.setTimeout(() => syncSlotState(), 2500); return () => { window.clearTimeout(fallbackTimer); observer?.disconnect(); }; }, [loadFailed, scriptReady]);
  if (!publisherId || !slotId || loadFailed) return null;
  return <div className={styles.adSenseClip} aria-hidden={!showLiveAd ? 'true' : undefined}>{scriptReady ? <ins ref={adRef} className={['adsbygoogle', styles.adSense, showLiveAd ? styles.adSenseVisible : ''].filter(Boolean).join(' ')} style={{ '--adsense-height': `${placementConfig.maxHeight || placementConfig.minHeight || 132}px` }} data-ad-client={publisherId} data-ad-slot={slotId} data-ad-format="horizontal" data-full-width-responsive="false" /> : null}</div>;
}
