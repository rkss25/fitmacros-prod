import { appIcons } from '../../components/ui/appIcons';
import {
  CONNECTED_MENU_MORE_PANEL_WIDTH_PX,
  CONNECTED_MENU_VARIANTS,
  getConnectedMenuPanelAttributes,
  getConnectedMenuPanelClassName,
  getConnectedMenuPanelStyle,
} from '../../components/ui/ConnectedMenu';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';

import ConsentPreferencesSheet from '../../components/consent/ConsentPreferencesSheet';
import DialogOverlay from '../../components/ui/overlays/DialogOverlay';
import ScrollDownIndicator from '../../components/ui/ScrollDownIndicator';
import TapFeedbackButton from '../../components/ui/TapFeedbackButton';
import UserAvatar from '../../components/ui/UserAvatar';
import PremiumLockBadge from '../../components/premium/PremiumLockBadge';
import usePremiumPrompt from '../../components/premium/usePremiumPrompt';
import usePwaInstallPrompt from '../../lib/hooks/usePwaInstallPrompt';
import { featureKeys } from '../../domain/features';
import { getInitialOnboardingRecord } from '../../lib/firebase/onboardingRepo';
import { getProfilePhotoDownloadUrl } from '../../lib/firebase/profilePhotoRepo';
import { reportError } from '../../lib/observability/errorReporter';
import {
  AUTHENTICATED_CONTENT_FRAME_SELECTOR,
  clampToRange,
  getAuthenticatedBottomBoundary,
  getAuthenticatedContentBounds,
  getFiniteRect,
} from '../../lib/ui/authenticatedWebGeometry';
import { useAuthStore } from '../../stores/authStore';
import { useIsAdmin } from '../../stores/authStore.selectors';
import { useFeatureAllowed } from '../../stores/billingStore.selectors';
import { useProfileRecord, useSavedProfile } from '../../stores/profileStore.selectors';
import {
  useAccent,
  useCloseMoreOverlayAction,
  useMoreOverlayOpen,
  useSetAccentAction,
  useSetThemeAction,
  useTheme,
} from '../../stores/uiStore.selectors';

import { useProtectedNavigation } from '../../navigation/protected/ProtectedNavigationContext';

import styles from './MoreOverlay.module.css';

const rowIconProps = { size: 15, strokeWidth: 2.1 };
const preferenceIconProps = { size: 16, strokeWidth: 2.15 };
const ACCENT_DRAG_CLICK_THRESHOLD_PX = 24;
const MORE_OVERLAY_TRIGGER_ANCHOR_SELECTOR = '[data-more-overlay-anchor="true"]';
const MORE_OVERLAY_TRIGGER_SELECTOR = '[data-more-overlay-trigger="true"]';
const MORE_OVERLAY_VIEWPORT_PADDING_PX = 10;
const MORE_OVERLAY_BOTTOM_MARGIN_PX = 12;
const MORE_OVERLAY_TRIGGER_GAP_PX = 8;
const MORE_OVERLAY_FALLBACK_PANEL_WIDTH_PX = CONNECTED_MENU_MORE_PANEL_WIDTH_PX;
const MORE_OVERLAY_MOBILE_WIDTH_RATIO = 0.75;

function getMoreOverlayTriggerElement() {
  return document.querySelector(MORE_OVERLAY_TRIGGER_ANCHOR_SELECTOR) ||
    document.querySelector(MORE_OVERLAY_TRIGGER_SELECTOR);
}

function getViewportSize() {
  if (typeof window === 'undefined') {
    return { width: 0, height: 0 };
  }

  return {
    width: window.innerWidth || document.documentElement?.clientWidth || 0,
    height: window.innerHeight || document.documentElement?.clientHeight || 0,
  };
}

function estimatePanelWidth(availableWidth, viewportWidth) {
  const mobileWidth = viewportWidth <= 520
    ? viewportWidth * MORE_OVERLAY_MOBILE_WIDTH_RATIO
    : MORE_OVERLAY_FALLBACK_PANEL_WIDTH_PX;
  return Math.max(1, Math.min(MORE_OVERLAY_FALLBACK_PANEL_WIDTH_PX, mobileWidth, availableWidth || MORE_OVERLAY_FALLBACK_PANEL_WIDTH_PX));
}

function getMoreOverlayLayoutVars() {
  if (typeof document === 'undefined' || typeof window === 'undefined') {
    return null;
  }

  const triggerRect = getFiniteRect(getMoreOverlayTriggerElement());
  if (!triggerRect) {
    return null;
  }

  const { width: viewportWidth } = getViewportSize();
  const contentBounds = getAuthenticatedContentBounds({ padding: MORE_OVERLAY_VIEWPORT_PADDING_PX });
  const availableWidth = Math.max(1, contentBounds.right - contentBounds.left);
  const panelWidth = estimatePanelWidth(availableWidth, viewportWidth);
  const maxLeft = Math.max(contentBounds.left, contentBounds.right - panelWidth);
  const left = clampToRange(contentBounds.left, contentBounds.left, maxLeft);
  const top = Math.max(
    MORE_OVERLAY_VIEWPORT_PADDING_PX,
    triggerRect.bottom + MORE_OVERLAY_TRIGGER_GAP_PX
  );
  const bottomBoundary = getAuthenticatedBottomBoundary({
    padding: MORE_OVERLAY_VIEWPORT_PADDING_PX + MORE_OVERLAY_BOTTOM_MARGIN_PX,
    fallbackClearance: 78 + MORE_OVERLAY_BOTTOM_MARGIN_PX,
  });
  const maxHeight = Math.max(1, bottomBoundary - top);
  const originX = clampToRange(
    triggerRect.left + triggerRect.width / 2 - left,
    18,
    Math.max(18, panelWidth - 18)
  );

  return {
    '--more-overlay-left': `${Math.round(left)}px`,
    '--more-overlay-top': `${Math.round(top)}px`,
    '--more-overlay-max-height': `${Math.round(maxHeight)}px`,
    '--more-overlay-origin-x': `${Math.round(originX)}px`,
    '--more-overlay-trigger-width': `${Math.round(triggerRect.width)}px`,
    '--more-overlay-trigger-gap': `${MORE_OVERLAY_TRIGGER_GAP_PX}px`,
    '--connected-menu-origin-x': `${Math.round(originX)}px`,
    '--connected-menu-origin-y': '0px',
    '--connected-menu-trigger-width': `${Math.round(triggerRect.width)}px`,
    '--connected-menu-trigger-height': `${Math.round(triggerRect.height)}px`,
    '--connected-menu-trigger-gap': `${MORE_OVERLAY_TRIGGER_GAP_PX}px`,
  };
}

function sameLayoutVars(a, b) {
  if (a === b) return true;
  if (!a || !b) return false;

  return a['--more-overlay-left'] === b['--more-overlay-left'] &&
    a['--more-overlay-top'] === b['--more-overlay-top'] &&
    a['--more-overlay-max-height'] === b['--more-overlay-max-height'] &&
    a['--more-overlay-origin-x'] === b['--more-overlay-origin-x'];
}

const themeOptions = Object.freeze([
  { key: 'system', label: 'System', icon: appIcons.more.themeSystem },
  { key: 'dark', label: 'Dark', icon: appIcons.more.themeDark },
  { key: 'light', label: 'Light', icon: appIcons.more.themeLight },
]);

const accentOptions = Object.freeze([
  { key: 'green', label: 'Green' },
  { key: 'blue', label: 'Blue' },
  { key: 'pink', label: 'Pink' },
  { key: 'breakfast', label: 'Violet' },
  { key: 'dinner', label: 'Orange' },
  { key: 'lunch', label: 'Sky blue' },
]);

function getSelectedAccentWindowStart(options, selectedAccent, visibleCount = 3) {
  const safeOptions = Array.isArray(options) ? options : [];
  const selectedIndex = safeOptions.findIndex((option) => option.key === selectedAccent);
  if (selectedIndex < 0) return 0;
  return Math.min(Math.max(selectedIndex - visibleCount + 1, 0), Math.max(safeOptions.length - visibleCount, 0));
}

function isScrollable(node) {
  if (!node) return false;
  return node.scrollHeight - node.clientHeight > 4;
}

export default function MoreOverlay() {
  const [consentPreferencesOpen, setConsentPreferencesOpen] = useState(false);
  const [canScrollDown, setCanScrollDown] = useState(false);
  const [onboardingDisplayName, setOnboardingDisplayName] = useState('');
  const [profilePhotoSrc, setProfilePhotoSrc] = useState('');
  const [layoutVars, setLayoutVars] = useState(null);
  const [mobileSettingsPresentation, setMobileSettingsPresentation] = useState(
    () => typeof window !== 'undefined' && Boolean(window.matchMedia?.('(max-width: 767px)').matches)
  );
  const [accentHiddenCounts, setAccentHiddenCounts] = useState({ left: 0, right: Math.max(0, accentOptions.length - 3) });
  const scrollBodyRef = useRef(null);
  const panelRef = useRef(null);
  const accentOptionsRef = useRef(null);
  const accentDragStateRef = useRef(null);
  const accentClickSuppressedRef = useRef(false);
  const installSurfaceRecordedRef = useRef(false);
  const accentClickSuppressTimerRef = useRef(null);
  useEffect(() => {
    const media = typeof window !== 'undefined' ? window.matchMedia?.('(max-width: 767px)') : null;
    if (!media) return undefined;
    const sync = () => setMobileSettingsPresentation(media.matches);
    sync();
    media.addEventListener?.('change', sync);
    return () => media.removeEventListener?.('change', sync);
  }, []);

  const open = useMoreOverlayOpen();
  const overlayPresent = open;
  const closeMoreOverlay = useCloseMoreOverlayAction();
  const { navigateToTab, navigateToMoreScreen } = useProtectedNavigation();
  const theme = useTheme();
  const accent = useAccent();
  const setTheme = useSetThemeAction();
  const setAccent = useSetAccentAction();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const isAdmin = useIsAdmin();
  const profileRecord = useProfileRecord();
  const savedProfile = useSavedProfile();
  const hasSimulatorAccess = useFeatureAllowed(featureKeys.simulator);
  const showGoPremium = true;
  const { openPremiumPrompt } = usePremiumPrompt('more');
  const { recordSurfaceShown: recordPwaInstallSurfaceShown } = usePwaInstallPrompt();

  const profileName = useMemo(() => {
    return String(
      savedProfile?.preferredName ||
        profileRecord?.profile?.preferredName ||
        savedProfile?.displayName ||
        profileRecord?.profile?.displayName ||
        onboardingDisplayName ||
        ''
    ).trim();
  }, [
    onboardingDisplayName,
    profileRecord?.profile?.displayName,
    profileRecord?.profile?.preferredName,
    savedProfile?.displayName,
    savedProfile?.preferredName,
  ]);

  const greeting = profileName ? `Hi ${profileName}!` : 'Hi!';

  // Keep Install App discoverable as a stable help/product page. The page
  // explains browser install support and native store availability without
  // hiding itself behind browser prompt state.
  const installEntryVisible = true;


  useLayoutEffect(() => {
    if (!overlayPresent) {
      setLayoutVars(null);
      return undefined;
    }

    let frame = 0;

    function updateLayoutVars() {
      const nextVars = getMoreOverlayLayoutVars();
      setLayoutVars((currentVars) => sameLayoutVars(currentVars, nextVars) ? currentVars : nextVars);
    }

    function queueLayoutVarsUpdate() {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(updateLayoutVars);
    }

    updateLayoutVars();
    queueLayoutVarsUpdate();

    const trigger = getMoreOverlayTriggerElement();
    const contentFrame = document.querySelector(AUTHENTICATED_CONTENT_FRAME_SELECTOR);
    const bottomNav = document.querySelector('nav[aria-label="Main navigation"]');
    const resizeObserver = typeof ResizeObserver === 'function'
      ? new ResizeObserver(queueLayoutVarsUpdate)
      : null;

    if (resizeObserver) {
      if (trigger) resizeObserver.observe(trigger);
      if (contentFrame) resizeObserver.observe(contentFrame);
      if (bottomNav) resizeObserver.observe(bottomNav);
      if (panelRef.current) resizeObserver.observe(panelRef.current);
    }

    window.addEventListener('resize', queueLayoutVarsUpdate);
    window.addEventListener('scroll', queueLayoutVarsUpdate, true);

    return () => {
      window.cancelAnimationFrame(frame);
      resizeObserver?.disconnect();
      window.removeEventListener('resize', queueLayoutVarsUpdate);
      window.removeEventListener('scroll', queueLayoutVarsUpdate, true);
    };
  }, [overlayPresent]);

  useEffect(() => {
    if (!open || !installEntryVisible || installSurfaceRecordedRef.current) {
      return;
    }

    installSurfaceRecordedRef.current = true;
    recordPwaInstallSurfaceShown('more_menu_install_row');
  }, [installEntryVisible, open, recordPwaInstallSurfaceShown]);


  const updateScrollHint = useCallback(() => {
    const node = scrollBodyRef.current;
    if (!node) {
      setCanScrollDown(false);
      return;
    }

    const atBottom = node.scrollTop + node.clientHeight >= node.scrollHeight - 8;
    setCanScrollDown(isScrollable(node) && !atBottom);
  }, []);



  useEffect(() => {
    if (!open) {
      return undefined;
    }

    let cancelled = false;
    const photoReference = profileRecord?.photoURL || savedProfile?.photoURL || '';

    if (!photoReference) {
      setProfilePhotoSrc('');
      return () => {
        cancelled = true;
      };
    }

    getProfilePhotoDownloadUrl(photoReference)
      .then((url) => {
        if (!cancelled) {
          setProfilePhotoSrc(url || '');
        }
      })
      .catch(() => {
        if (!cancelled) {
          setProfilePhotoSrc('');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [open, profileRecord?.photoURL, savedProfile?.photoURL]);

  useEffect(() => {
    if (!open || profileName || !user?.uid) return undefined;

    let cancelled = false;

    getInitialOnboardingRecord(user.uid)
      .then((record) => {
        if (!cancelled) {
          setOnboardingDisplayName(String(record?.displayName || '').trim());
        }
      })
      .catch(() => {
        if (!cancelled) {
          setOnboardingDisplayName('');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [open, profileName, user?.uid]);

  const updateAccentHiddenCounts = useCallback(() => {
    const node = accentOptionsRef.current;
    if (!node) {
      setAccentHiddenCounts({ left: 0, right: Math.max(0, accentOptions.length - 3) });
      return;
    }

    const optionWidth = Number.parseFloat(
      window.getComputedStyle(node).getPropertyValue('--more-preference-option-size')
    ) || 28;
    const gap = Number.parseFloat(window.getComputedStyle(node).columnGap || window.getComputedStyle(node).gap) || 8;
    const step = optionWidth + gap;
    const left = Math.max(0, Math.round(node.scrollLeft / step));
    const visibleCount = Math.max(1, Math.round((node.clientWidth + gap) / step));
    const maxLeft = Math.max(0, accentOptions.length - visibleCount);
    const clampedLeft = Math.min(left, maxLeft);
    setAccentHiddenCounts({
      left: clampedLeft,
      right: Math.max(0, accentOptions.length - visibleCount - clampedLeft),
    });
  }, []);

  useEffect(() => {
    if (!open) return;
    const node = accentOptionsRef.current;
    if (!node) return;

    const startIndex = getSelectedAccentWindowStart(accentOptions, accent, 3);
    const optionWidth = Number.parseFloat(
      window.getComputedStyle(node).getPropertyValue('--more-preference-option-size')
    ) || 28;
    const gap = Number.parseFloat(window.getComputedStyle(node).columnGap || window.getComputedStyle(node).gap) || 8;
    node.scrollTo({ left: startIndex * (optionWidth + gap), behavior: 'auto' });
    const frame = window.requestAnimationFrame(updateAccentHiddenCounts);
    node.addEventListener('scroll', updateAccentHiddenCounts, { passive: true });
    window.addEventListener('resize', updateAccentHiddenCounts);
    const resizeObserver = typeof ResizeObserver === 'function'
      ? new ResizeObserver(updateAccentHiddenCounts)
      : null;
    resizeObserver?.observe(node);

    return () => {
      window.cancelAnimationFrame(frame);
      node.removeEventListener('scroll', updateAccentHiddenCounts);
      window.removeEventListener('resize', updateAccentHiddenCounts);
      resizeObserver?.disconnect();
    };
  }, [accent, open, updateAccentHiddenCounts]);

  useEffect(() => () => {
    if (accentClickSuppressTimerRef.current) {
      window.clearTimeout(accentClickSuppressTimerRef.current);
    }
  }, []);

  useEffect(() => {
    if (!open) return undefined;

    const node = scrollBodyRef.current;
    if (!node) return undefined;

    const frame = window.requestAnimationFrame(updateScrollHint);
    node.addEventListener('scroll', updateScrollHint, { passive: true });
    window.addEventListener('resize', updateScrollHint);

    const resizeObserver =
      typeof ResizeObserver === 'function'
        ? new ResizeObserver(updateScrollHint)
        : null;

    resizeObserver?.observe(node);

    return () => {
      window.cancelAnimationFrame(frame);
      node.removeEventListener('scroll', updateScrollHint);
      window.removeEventListener('resize', updateScrollHint);
      resizeObserver?.disconnect();
    };
  }, [open, updateScrollHint]);

  if (!overlayPresent) {
    return null;
  }

  const panelLayoutReady = Boolean(layoutVars);
  const panelMotionClassName = '';

  function handleNavigateToTab(tabKey) {
    closeMoreOverlay();
    navigateToTab(tabKey);
  }

  function handleNavigateToMoreScreen(screenKey) {
    closeMoreOverlay();
    navigateToMoreScreen(screenKey);
  }

  async function handleSignOut() {
    closeMoreOverlay();
    try {
      await logout();
    } catch (error) {
      reportError(error, { area: 'auth', action: 'more_sign_out' });
    }
  }

  function handleInstallApp() {
    recordPwaInstallSurfaceShown('more_menu_install_page');
    handleNavigateToMoreScreen('install-app');
  }

  function handleGoPremium() {
    handleNavigateToTab('premium');
  }

  function handleSimulator() {
    if (hasSimulatorAccess) {
      handleNavigateToTab('projectionSimulator');
      return;
    }

    closeMoreOverlay();
    openPremiumPrompt(featureKeys.simulator);
  }

  function scrollToBottom() {
    const node = scrollBodyRef.current;
    if (!node) return;
    node.scrollTo({ top: node.scrollHeight, behavior: 'smooth' });
  }



  function handleAccentWheel(event) {
    const node = accentOptionsRef.current;
    if (!node) return;
    const maxScrollLeft = Math.max(0, node.scrollWidth - node.clientWidth);
    if (maxScrollLeft <= 2) return;

    const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
    if (!delta) return;

    const canMoveLeft = delta < 0 && node.scrollLeft > 1;
    const canMoveRight = delta > 0 && node.scrollLeft < maxScrollLeft - 1;
    if (!canMoveLeft && !canMoveRight) return;

    event.preventDefault();
    node.scrollBy({ left: delta, behavior: 'auto' });
  }

  function handleAccentDragStart(event) {
    if (event.button !== undefined && event.button !== 0) return;
    const node = accentOptionsRef.current;
    if (!node) return;

    accentDragStateRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      scrollLeft: node.scrollLeft,
      accentKey: event.target?.closest?.('button[data-accent-option]')?.dataset?.accentOption || '',
      didDrag: false,
    };

    event.currentTarget.setPointerCapture?.(event.pointerId);
  }

  function handleAccentDragMove(event) {
    const state = accentDragStateRef.current;
    const node = accentOptionsRef.current;
    if (!state || !node || state.pointerId !== event.pointerId) return;

    const deltaX = event.clientX - state.startX;
    if (Math.abs(deltaX) > ACCENT_DRAG_CLICK_THRESHOLD_PX) {
      state.didDrag = true;
      event.preventDefault();
      node.scrollLeft = state.scrollLeft - deltaX;
    }
  }

  function handleAccentDragEnd(event) {
    const state = accentDragStateRef.current;
    if (!state || state.pointerId !== event.pointerId) return;

    if (state.didDrag) {
      suppressAccentClick();
    } else {
      const releaseTarget = typeof document !== 'undefined'
        ? document.elementFromPoint(event.clientX, event.clientY)
        : null;
      const releasedAccentKey = releaseTarget
        ?.closest?.('button[data-accent-option]')
        ?.dataset?.accentOption;
      const nextAccentKey = releasedAccentKey || state.accentKey;
      if (nextAccentKey) {
        setAccent(nextAccentKey);
      }
    }
    event.currentTarget.releasePointerCapture?.(event.pointerId);
    accentDragStateRef.current = null;
  }

  function suppressAccentClick() {
    accentClickSuppressedRef.current = true;
    if (accentClickSuppressTimerRef.current) {
      window.clearTimeout(accentClickSuppressTimerRef.current);
    }
    accentClickSuppressTimerRef.current = window.setTimeout(() => {
      accentClickSuppressedRef.current = false;
      accentClickSuppressTimerRef.current = null;
    }, 120);
  }

  function handleAccentOptionClick(event, accentKey) {
    if (accentClickSuppressedRef.current) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }

    setAccent(accentKey);
  }

  return (
    <DialogOverlay
      open={overlayPresent}
      onClose={closeMoreOverlay}
      className={styles.root}
      rootStyle={layoutVars || undefined}
      backdropClassName={styles.backdrop}
      panelClassName={getConnectedMenuPanelClassName({
        variant: CONNECTED_MENU_VARIANTS.more,
        placement: 'bottom',
        className: [
          styles.panel,
          !panelLayoutReady ? styles.panelMeasuring : '',
          panelMotionClassName,
        ].filter(Boolean).join(' '),
      })}
      panelStyle={getConnectedMenuPanelStyle({
        originX: 'var(--more-overlay-origin-x, 20px)',
        originY: '0px',
        triggerWidth: 'var(--more-overlay-trigger-width, 38px)',
        triggerGap: 'var(--more-overlay-trigger-gap, 12px)',
        style: {},
      })}
      panelProps={{
        ...getConnectedMenuPanelAttributes({
          variant: CONNECTED_MENU_VARIANTS.more,
          placement: 'bottom',
        }),
        'aria-modal': mobileSettingsPresentation || undefined,
      }}
      panelRef={panelRef}
      panelAs="aside"
      panelRole="dialog"
      panelAriaLabel={mobileSettingsPresentation ? 'Settings' : 'More navigation menu'}
      role={undefined}
      ariaLabel="More navigation"
      ariaModal={false}
      lockBodyScroll={mobileSettingsPresentation}
      trapFocus={mobileSettingsPresentation}
      backdropAriaLabel="Close more menu"
      closeOnBackdrop={open}
      closeOnEscape={open}
    >
        <div ref={scrollBodyRef} className={styles.scrollBody}>
          <div className={styles.mobileHeader}>
            <div className={styles.mobileHeaderText}>
              <span className={styles.mobileHeaderEyebrow}>fitmacros</span>
              <h2>Settings</h2>
            </div>
            <button type="button" className={styles.mobileClose} onClick={closeMoreOverlay} aria-label="Close settings">
              <appIcons.actions.close size={22} strokeWidth={2} aria-hidden="true" />
            </button>
          </div>
          <SpecialMenuItem
            title={greeting}
            subtitle="View Profile"
            onClick={() => handleNavigateToTab('profile')}
            visual={(
              <UserAvatar
                imageSrc={profilePhotoSrc}
                fallbackGender={savedProfile?.sex || profileRecord?.sex || profileRecord?.profile?.sex}
                label="Profile photo"
                className={styles.avatar}
                iconSize={18}
                imageFocus={profileRecord?.profilePhotoFocus || savedProfile?.profilePhotoFocus}
              />
            )}
          />

          <div className={styles.list}>
            <MenuSection label="APP">
              {isAdmin ? (
                <>
                  <MenuRow icon={<appIcons.more.admin {...rowIconProps} />} label="Admin" onClick={() => handleNavigateToTab('admin')} />
                  <MenuRow icon={<appIcons.more.wiki {...rowIconProps} />} label="Wiki" onClick={() => handleNavigateToTab('wiki')} />
                </>
              ) : null}
              <MenuRow
                icon={<appIcons.more.simulator {...rowIconProps} />}
                label="Simulator"
                locked={!hasSimulatorAccess}
                onClick={handleSimulator}
              />
              {showGoPremium ? (
                <MenuRow
                  icon={<appIcons.more.premium {...rowIconProps} />}
                  label="Go Premium"
                  onClick={handleGoPremium}
                />
              ) : null}
            </MenuSection>
            <MenuSection label="HELP & SUPPORT">
              {installEntryVisible ? (
                <MenuRow icon={<appIcons.more.install {...rowIconProps} />} label="Install App" onClick={handleInstallApp} />
              ) : null}
              <MenuRow icon={<appIcons.more.support {...rowIconProps} />} label="Support Center" onClick={() => handleNavigateToMoreScreen('support')} />
              <MenuRow icon={<appIcons.more.troubleshooting {...rowIconProps} />} label="Troubleshooting" onClick={() => handleNavigateToMoreScreen('troubleshooting')} />
              <MenuRow icon={<appIcons.more.faq {...rowIconProps} />} label="FAQ" onClick={() => handleNavigateToMoreScreen('faq')} />
              <MenuRow icon={<appIcons.more.status {...rowIconProps} />} label="Status" onClick={() => handleNavigateToMoreScreen('status')} />
            </MenuSection>

            <MenuSection label="CONTACT">
              <MenuRow icon={<appIcons.more.contact {...rowIconProps} />} label="Contact" onClick={() => handleNavigateToMoreScreen('contact')} />
              <MenuRow icon={<appIcons.more.feedback {...rowIconProps} />} label="Feedback" onClick={() => handleNavigateToMoreScreen('feedback')} />
            </MenuSection>

            <MenuSection label="LEGAL & ACCOUNT">
              <MenuRow icon={<appIcons.more.terms {...rowIconProps} />} label="Terms of Service" onClick={() => handleNavigateToMoreScreen('terms')} />
              <MenuRow icon={<appIcons.more.privacy {...rowIconProps} />} label="Privacy Policy" onClick={() => handleNavigateToMoreScreen('privacy')} />
              <MenuRow icon={<appIcons.more.cookies {...rowIconProps} />} label="Cookie Preferences" onClick={() => setConsentPreferencesOpen(true)} />
              <MenuRow icon={<appIcons.more.deleteAccount {...rowIconProps} />} label="Delete Account" onClick={() => handleNavigateToMoreScreen('delete-account')} />
            </MenuSection>


            <MenuSection label="SETTINGS">
              <PreferenceMenuRow icon={<appIcons.more.theme {...rowIconProps} />} label="Theme" controlsClassName={styles.themeControls}>
                {themeOptions.map((option) => {
                  const Icon = option.icon;
                  const selected = theme === option.key;

                  return (
                    <TapFeedbackButton
                      key={option.key}
                      className={styles.preferenceOption}
                      data-selected={selected ? 'true' : 'false'}
                      aria-pressed={selected}
                      aria-label={`${option.label} theme`}
                      title={`${option.label} theme`}
                      onClick={() => setTheme(option.key)}
                    >
                      <Icon {...preferenceIconProps} aria-hidden="true" />
                    </TapFeedbackButton>
                  );
                })}
              </PreferenceMenuRow>
              <div className={styles.preferenceMenuRow}>
                <span className={styles.iconWrap} aria-hidden="true"><appIcons.more.accent {...rowIconProps} /></span>
                <span className={styles.preferenceMenuLabel}>Accent</span>
                <div className={styles.accentRailShell} aria-label="Accent color options">
                  <span
                    className={styles.accentHiddenCount}
                    data-empty={accentHiddenCounts.left > 0 ? 'false' : 'true'}
                    aria-hidden="true"
                  >
                    {accentHiddenCounts.left > 0 ? `${accentHiddenCounts.left}+` : '0+'}
                  </span>
                  <div
                    ref={accentOptionsRef}
                    className={[styles.preferenceControls, styles.accentControls].filter(Boolean).join(' ')}
                    onPointerDown={handleAccentDragStart}
                    onPointerMove={handleAccentDragMove}
                    onPointerUp={handleAccentDragEnd}
                    onPointerCancel={handleAccentDragEnd}
                    onWheel={handleAccentWheel}
                  >
                    {accentOptions.map((option) => {
                      const selected = accent === option.key;

                      return (
                        <TapFeedbackButton
                          key={option.key}
                          className={styles.accentOption}
                          data-accent-option={option.key}
                          data-selected={selected ? 'true' : 'false'}
                          aria-pressed={selected}
                          aria-label={`${option.label} accent`}
                          title={`${option.label} accent`}
                          onClick={(event) => handleAccentOptionClick(event, option.key)}
                            >
                          <span className={styles.accentSwatch} aria-hidden="true" />
                        </TapFeedbackButton>
                      );
                    })}
                  </div>
                  <span
                    className={styles.accentHiddenCount}
                    data-empty={accentHiddenCounts.right > 0 ? 'false' : 'true'}
                    aria-hidden="true"
                  >
                    {accentHiddenCounts.right > 0 ? `+${accentHiddenCounts.right}` : '+0'}
                  </span>
                </div>
              </div>
              <MenuRow icon={<appIcons.more.signOut {...rowIconProps} />} label="Sign out" onClick={handleSignOut} danger />
            </MenuSection>
          </div>
        </div>

        {canScrollDown ? (
          <ScrollDownIndicator
            className={styles.scrollHint}
            onClick={scrollToBottom}
            label="Scroll to bottom of more menu"
          />
        ) : null}
      <ConsentPreferencesSheet
        open={consentPreferencesOpen}
        onClose={() => setConsentPreferencesOpen(false)}
      />
    </DialogOverlay>
  );
}

function SpecialMenuItem({ title, subtitle, onClick, visual = null, titleIcon = null, premium = false }) {
  const hasVisual = Boolean(visual);

  return (
    <TapFeedbackButton
      enableTapFeedback
      data-has-visual={hasVisual ? 'true' : 'false'}
      data-premium={premium ? 'true' : 'false'}
      className={styles.specialMenuItem}
      onClick={onClick}
    >
      {hasVisual ? <span className={styles.specialMenuVisual}>{visual}</span> : null}
      <span className={styles.specialMenuCopy}>
        <span className={styles.specialMenuTitleRow}>
          {titleIcon ? <span className={styles.specialMenuTitleIcon}>{titleIcon}</span> : null}
          <span className={styles.specialMenuTitle}>{title}</span>
        </span>
        <span className={styles.specialMenuHint}>{subtitle}</span>
      </span>
    </TapFeedbackButton>
  );
}

function MenuSection({ label, children }) {
  return (
    <div className={styles.menuSection} aria-label={label}>
      <div className={styles.menuSectionLabel}>{label}</div>
      <div className={styles.menuSectionRows}>{children}</div>
    </div>
  );
}

function MenuRow({ icon, label, onClick, locked = false, danger = false, premium = false }) {
  return (
    <TapFeedbackButton
      onClick={onClick}
      enableTapFeedback
      className={[styles.row, locked ? styles.rowLocked : '', premium ? styles.rowPremium : '', danger ? styles.rowDanger : ''].filter(Boolean).join(' ')}
      aria-label={locked ? `${label} - Premium feature` : label}
    >
      <span className={styles.iconWrap}>{icon}</span>
      <span className={styles.labelWrap}>
        <span className={styles.label}>{label}</span>
      </span>
      {locked ? <PremiumLockBadge className={styles.rowLockBadge} /> : <span className={styles.rowMetaPlaceholder} aria-hidden="true" />}
    </TapFeedbackButton>
  );
}

function PreferenceMenuRow({ icon, label, children, valueRef = null, controlsClassName = '', controlsProps = {} }) {
  return (
    <div className={styles.preferenceMenuRow} aria-label={`${label} setting`}>
      <span className={styles.iconWrap}>{icon}</span>
      <span className={styles.preferenceMenuLabel}>{label}</span>
      <div ref={valueRef} className={[styles.preferenceControls, controlsClassName].filter(Boolean).join(' ')} {...controlsProps}>{children}</div>
    </div>
  );
}
